#!/bin/zsh
# Publishes the built preview/ folder to GitHub Pages. usage: tools/publish.sh "message"  (commit main first)
set -e; cd "${0:h}/.."; export GIT_INDEX_FILE=$PWD/.git/pages-index
B=$(printf '' | git hash-object -w --stdin); git read-tree main:preview; git update-index --add --cacheinfo 100644,$B,.nojekyll; T=$(git write-tree); unset GIT_INDEX_FILE; rm -f .git/pages-index
C=$(git commit-tree $T -p gh-pages -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"); git branch -f gh-pages $C; git push -q origin main gh-pages; echo ${C:0:7}
