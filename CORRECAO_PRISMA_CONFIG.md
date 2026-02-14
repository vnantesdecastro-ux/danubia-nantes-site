# ✅ Correção: prisma.config.ts

## 🔧 Problema Corrigido

**Erro:** `'adapter' does not exist in type '{ url?: string | undefined; shadowDatabaseUrl?: string | undefined; }'`

**Correção:**
- Removido `adapter: "sqlite"` do `datasource`
- O adapter é definido no `schema.prisma`, não no config

## 📤 Enviar para GitHub

Execute estes comandos no **Git Bash**:

```bash
cd /c/Users/victo/Desktop/danubia-nantes-site
git add .
git commit -m "Fix: Remover adapter inválido do prisma.config.ts"
git push
```

---

## 🚀 Depois de Enviar

1. O Vercel vai detectar automaticamente
2. Vai fazer um novo deploy
3. O build deve funcionar agora! ✅

---

**Correção aplicada!** 🎉

