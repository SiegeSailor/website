#!/bin/bash
#
# Moderate the comments that /api/comments stores in DynamoDB.
#
# Every new comment is stored as "pending" and only this script changes that,
# so nothing reaches readers without passing through here. CloudFront caches a
# article's comments for 60 seconds, so a change shows within a minute.
#
# Usage:  bash scripts/dynamodb-moderate.sh COMMAND
#
# Commands:
#   list [OPTIONS]                    List comments with their status
#   approve ARTICLE ID                Approve a comment, which makes it live
#   reject ARTICLE ID                 Reject a comment, which hides it
#   reply [OPTIONS] ARTICLE ID TEXT   Approve a comment and reply to it
#
# Options for list:
#   -f, --filter filter   Only list 1 status: "status=approved" (live),
#                         "status=pending", or "status=rejected"
#
# Options for reply:
#   -a, --author string   Name on the reply (default "Jin Yu Zhang")
#
# Global Options:
#       --help            Print usage
#
# ARTICLE is a date, e.g., 2026-01-01, and "list" prints each ID.

set -o errexit

readonly BLUE="\033[0;34m"
readonly GREEN="\033[0;32m"
readonly YELLOW="\033[1;33m"
readonly NONE="\033[0m"

readonly TABLE="siegesailor-website-production-comments"
readonly PATTERN_ARTICLE="^[0-9]{4}-[0-9]{2}-[0-9]{2}$"
readonly PATTERN_ID="^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z#[0-9a-f]{4}$"

#######################################
# Print the usage from the top of this file, so the two never differ.
# Outputs:
#   Every command and option
#######################################
usage() {
  sed -n '/^# Usage:/,/^$/s/^# \{0,1\}//p' "$0"
}

#######################################
# Exit with an error and where to find the usage.
# Arguments:
#   $1 - What went wrong
# Outputs:
#   The error, to stderr
#######################################
fail() {
  echo -e "${YELLOW}[ERROR] $1${NONE}" >&2
  echo -e "${GREEN}[INFO] Run 'bash scripts/dynamodb-moderate.sh --help' for more information${NONE}" >&2
  exit 1
}

#######################################
# Quote text as a JSON string.
# Arguments:
#   $1 - Any text
# Outputs:
#   The JSON string, quotes included
#######################################
to_json_string() {
  local value="${1//\\/\\\\}"
  value="${value//\"/\\\"}"
  value="${value//$'\r'/}"
  value="${value//$'\n'/\\n}"
  value="${value//$'\t'/\\t}"
  printf '"%s"' "${value}"
}

#######################################
# Exit unless an article and a comment ID have the shape the API writes, since both
# are spliced into the key.
# Arguments:
#   $1 - Article date
#   $2 - Comment ID
#######################################
require_key() {
  if [[ ! "$1" =~ ${PATTERN_ARTICLE} ]] || [[ ! "$2" =~ ${PATTERN_ID} ]]; then
    fail "Expected a YYYY-MM-DD article and a comment ID from \"list\", got \"$1\" and \"$2\""
  fi
}

#######################################
# Print the comments, all of them unless filtered.
# Globals:
#   TABLE
# Arguments:
#   The options of list
# Outputs:
#   One comment per line: article, ID, status, name, parent ID, body
#######################################
list_comments() {
  local -a filter=()
  while [ "$#" -gt 0 ]; do
    case "$1" in
      -f | --filter)
        if [[ ! "$2" =~ ^status=(approved|pending|rejected)$ ]]; then
          fail "Invalid filter \"$2\"; use status=approved, status=pending, or status=rejected"
        fi
        filter=(
          --filter-expression "#status = :status"
          --expression-attribute-names '{"#status":"status"}'
          --expression-attribute-values "{\":status\":{\"S\":\"${2#status=}\"}}"
        )
        shift 2
        ;;
      *) fail "Unknown option or argument for \"list\": $1" ;;
    esac
  done

  echo -e "${GREEN}[INFO] Comments in ${TABLE}${NONE}"
  aws dynamodb scan --no-cli-pager \
    --table-name "${TABLE}" \
    "${filter[@]}" \
    --query "Items[].[post.S, id.S, status.S, name.S, parentId.S, body.S]" \
    --output text
}

#######################################
# Set the status of an existing comment.
# Globals:
#   TABLE
# Arguments:
#   $1 - Article date
#   $2 - Comment ID
#   $3 - Status: approved or rejected
#######################################
set_status() {
  require_key "$1" "$2"
  aws dynamodb update-item --no-cli-pager \
    --table-name "${TABLE}" \
    --key "{\"post\":{\"S\":\"$1\"},\"id\":{\"S\":\"$2\"}}" \
    --update-expression "SET #status = :status" \
    --condition-expression "attribute_exists(id)" \
    --expression-attribute-names '{"#status":"status"}' \
    --expression-attribute-values "{\":status\":{\"S\":\"$3\"}}"
}

#######################################
# Approve a top-level comment and publish an author reply under it.
# Globals:
#   TABLE
# Arguments:
#   The options of reply, then:
#   $1 - Article date
#   $2 - ID of the top-level comment being answered
#   $3 - Reply text
#######################################
reply() {
  local author="Jin Yu Zhang"
  while [[ "$1" == -* ]]; do
    case "$1" in
      -a | --author)
        [ -n "$2" ] || fail "\"$1\" needs a name"
        author="$2"
        shift 2
        ;;
      *) fail "Unknown option for \"reply\": $1" ;;
    esac
  done
  if [ "$#" -ne 3 ] || [ -z "$3" ]; then
    fail "\"reply\" requires 3 arguments, ARTICLE ID TEXT, after its options"
  fi
  require_key "$1" "$2"

  # The site shows one reply level, so an answer to a reply would never render.
  local parent
  parent="$(aws dynamodb get-item --no-cli-pager \
    --table-name "${TABLE}" \
    --key "{\"post\":{\"S\":\"$1\"},\"id\":{\"S\":\"$2\"}}" \
    --query "Item.parentId.S" \
    --output text)"
  if [ "${parent}" != "None" ]; then
    fail "$2 is itself a reply; answer ${parent} instead"
  fi

  set_status "$1" "$2" "approved"

  local -r created_at="$(date -u +"%Y-%m-%dT%H:%M:%S.000Z")"
  local suffix
  printf -v suffix "%04x" "${RANDOM}"
  aws dynamodb put-item --no-cli-pager \
    --table-name "${TABLE}" \
    --condition-expression "attribute_not_exists(id)" \
    --item "{
      \"post\": {\"S\": \"$1\"},
      \"id\": {\"S\": \"${created_at}#${suffix}\"},
      \"parentId\": {\"S\": \"$2\"},
      \"name\": {\"S\": $(to_json_string "${author}")},
      \"body\": {\"S\": $(to_json_string "$3")},
      \"status\": {\"S\": \"approved\"},
      \"isAuthor\": {\"BOOL\": true},
      \"createdAt\": {\"S\": \"${created_at}\"}
    }"
}

#######################################
# Main function.
# Arguments:
#   $1 - Command, from the usage at the top (default: --help)
#   The options and arguments of the command
# Outputs:
#   The comments for list, the usage for --help, a confirmation otherwise
#######################################
main() {
  # Only the root has a lockfile; source/ has a package.json of its own.
  if [ ! -f "package-lock.json" ]; then
    echo -e "${YELLOW}[ERROR] This script must be run from the root directory${NONE}" >&2
    exit 1
  fi

  local -r command="${1:---help}"
  if [ "${command}" = "--help" ] || [ "$2" = "--help" ]; then
    usage
    return
  fi
  shift

  case "${command}" in
    list)
      list_comments "$@"
      ;;
    approve)
      [ "$#" -eq 2 ] || fail "\"approve\" requires 2 arguments, ARTICLE ID"
      set_status "$1" "$2" "approved"
      echo -e "${BLUE}[DONE] Approved $2 on $1${NONE}"
      ;;
    reject)
      [ "$#" -eq 2 ] || fail "\"reject\" requires 2 arguments, ARTICLE ID"
      set_status "$1" "$2" "rejected"
      echo -e "${BLUE}[DONE] Rejected $2 on $1${NONE}"
      ;;
    reply)
      reply "$@"
      echo -e "${BLUE}[DONE] Approved the comment and replied to it${NONE}"
      ;;
    *)
      fail "Unknown command \"${command}\""
      ;;
  esac
}

main "$@"
