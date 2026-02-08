<div align="center">
  <img src="docs/logo_guardiao.png" alt="Logo Guardião" width="200" />



  **Uma solução integrada para monitoramento e integridade de logs, potencializada por IA.**

  [![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
  [![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
  [![Gemini AI](https://img.shields.io/badge/Gemini%20AI-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

  [Visualizar no AI Studio](https://ai.studio/apps/drive/1hP3vi1n-I-chIq7D1qmr7cUg5K-gC-wQ)
</div>

---

## 🚀 Sobre o Projeto

O **Guardião** é uma aplicação desenvolvida para o AI Studio que combina o poder da Inteligência Artificial com ferramentas robustas de verificação de integridade. O projeto consiste em uma interface web para interação e uma ferramenta de linha de comando (CLI) em Python para auditoria de arquivos de log.

## 🛠️ Tecnologias

- **Frontend/Backend:** Node.js & React (AI Studio App)
- **IA:** Google Gemini API
- **Segurança:** Ferramenta de integridade de logs em Python

## 💻 Execução Local

### Pré-requisitos
- **Node.js** (v18 ou superior recomendado)
- **NPM** ou **Yarn**

### Passo a Passo
1. **Clonar e Instalar:**
   ```bash
   git clone <repo-url>
   cd guardiao
   npm install
   ```

2. **Configuração:**
   Crie ou edite o arquivo `.env.local` e adicione sua chave de API:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   ```

3. **Iniciar App:**
   ```bash
   npm run dev
   ```

---

## 🛡️ CLI de Integridade (Python)

O projeto inclui um utilitário em Python para garantir que os arquivos de log não foram adulterados.

### Requisitos
- **Python 3.x**

### Comandos Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `init <diretorio>` | Inicializa a baseline de hashes para os arquivos de log. |
| `check <diretorio>` | Verifica se os arquivos atuais condizem com os hashes armazenados. |
| `update <arquivo>` | Atualiza o hash de um arquivo específico após modificações legítimas. |

#### Exemplos de uso:
```bash
# Inicializar monitoramento
python integrity_check.py init ./logs

# Verificar alterações
python integrity_check.py check ./logs

# Atualizar arquivo específico
python integrity_check.py update ./logs/access.log



#### URL do projeto: https://roadmap.sh/projects/file-integrity-checker
```

---
<div align="center">
  <sub>Desenvolvido por Henrique Dev.</sub>
</div>
