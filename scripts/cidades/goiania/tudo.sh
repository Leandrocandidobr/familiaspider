#!/bin/bash
set -e
cd "$(dirname "$0")"
 for f in ruas quadras lotes vias chao coisas mapeados grava; do python3 $f.py > /tmp/gyn_$f.txt; done; tail -4 /tmp/gyn_grava.txt | cut -c1-300; grep -E "árvores|postes " /tmp/gyn_coisas.txt
