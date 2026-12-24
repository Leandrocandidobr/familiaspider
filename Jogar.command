#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin"
if ! command -v node >/dev/null && [ -s "$HOME/.nvm/nvm.sh" ]; then . "$HOME/.nvm/nvm.sh"; fi
if ! command -v node >/dev/null; then
  echo "Falta o Node.js. Instale em https://nodejs.org (versão LTS) e abra este arquivo de novo."
  read -r -p "Enter para fechar"; exit 1
fi
node jogar.mjs || read -r -p "Deu erro. Copie a mensagem acima. Enter para fechar"
