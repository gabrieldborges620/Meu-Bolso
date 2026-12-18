# Meu Bolso

Painel responsivo de controle financeiro pessoal feito com **HTML, CSS, JavaScript e SQL**. Projeto de portfólio para demonstrar interface, manipulação do DOM, formulários, filtros, gráficos em CSS, persistência no navegador e modelagem relacional.

## Funcionalidades

- Cadastro e exclusão de receitas e despesas.
- Resumo mensal com saldo, receitas, despesas e percentual de economia.
- Filtro por tipo e busca por descrição ou categoria.
- Gráfico de despesas por categoria feito com CSS.
- Criação e acompanhamento de metas de economia.
- Navegação entre meses e exportação das transações para CSV.
- Layout adaptado para celular e computador.
- Dados salvos localmente no navegador usando `localStorage`.
- Esquema SQLite de referência em `database/schema.sql`.

## Como abrir

1. Baixe ou clone este repositório.
2. Abra `index.html` no navegador. Para uma experiência melhor, use a extensão **Live Server** do VS Code.
3. Clique em **Nova transação** para registrar entradas ou saídas.

Não precisa instalar dependências nem configurar servidor. Os dados ficam no navegador usado para abrir o projeto. O SQL está incluído como modelagem da próxima etapa; esta demonstração ainda não conecta a um servidor de banco.

## Estrutura

```text
meu-bolso/
├── index.html
├── styles.css
├── app.js
├── database/
│   └── schema.sql
└── README.md
```

## Ideias para evoluir

- Criar uma API e ligar o esquema SQL a um banco SQLite ou PostgreSQL.
- Adicionar autenticação e separar os dados por usuário.
- Permitir editar transações e definir limites por categoria.
- Criar testes automatizados para os cálculos do resumo mensal.

## Publicar no GitHub

Crie um repositório chamado `meu-bolso`, envie estes arquivos e ative o GitHub Pages nas configurações do repositório para mostrar a demonstração online.

## Licença

MIT — consulte `LICENSE`.
