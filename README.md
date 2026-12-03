# CLTRADER — Gestão inteligente de bancas
App 100% local (sem login e sem servidor): os dados ficam salvos no navegador do aparelho. Funciona em celular e computador e pode ser instalado como PWA.

## Rodar
```bash
npm install
npm run dev     # http://localhost:5173
npm test        # testes (Masaniello, juros e telas)
npm run build   # type-check + build de produção (pasta dist)
```
## Publicar na Vercel
1. Envie o projeto para um repositório no GitHub.
2. Na Vercel: Add New → Project → importe o repositório → Deploy (não precisa de variáveis).
3. No celular, abra o site e use "Adicionar à tela inicial".

## Observações
- Cada aparelho/navegador tem seus próprios dados. Use Ajustes → Exportar backup para guardar uma cópia.
- Cálculos em `src/lib/masaniello.ts` (Masaniello via recorrência V(n,k) e juros compostos).
