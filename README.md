# Árvores em Estrutura de Dados

Aplicação web interativa para visualização, análise estrutural, consulta de relações e percursos recursivos em árvores, desenvolvida para apoio à disciplina de Estrutura de Dados.

## Demonstração Online
- **Deploy na Vercel:** https://esfront-cyan.vercel.app

## Funcionalidades
- **Geração dinâmica de árvores:** suporte a entradas numéricas e de letras (com validação), nos modos:
  - **Árvore Binária de Busca (BST)**
  - **Árvore Binária (comum)**
  - **Árvore Ternária (grau 3)**
  
- **Métricas da árvore:** exibe tipo (incluindo identificação de árvore binária cheia quando aplicável), nível máximo e grau da árvore.
- **Nós por nível e capacidade:** apresenta a quantidade de nós em cada nível e o comparativo com a capacidade máxima ($2^{n-1}$ por nível e $2^n - 1$ no total para árvores binárias).
- **Consulta de nó:** busca por seleção ou digitação, exibindo **filhos**, **ascendentes**, **descendentes** e **irmãos**, com destaque visual na árvore.
- **Percursos recursivos animados:** **Pré-ordem**, **In-ordem** e **Pós-ordem**, com histórico e botão **Limpar**.
- **Interface e acessibilidade:** layout responsivo e alternância entre **tema claro e escuro** persistida via `localStorage`.

## Tecnologias Utilizadas
- **HTML5** (`index.html`)
- **CSS3** (`style.css` com variáveis CSS e `data-theme`)
- **JavaScript** (`script.js` com renderização SVG dinâmica)

## Créditos e Referências

- **Material didático:** conteúdos e conceitos da disciplina de Estrutura de Dados baseados no material do **Prof. Fabiano Fagundes**.