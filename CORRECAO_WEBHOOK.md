# ✅ Correção: Webhook - subtotal e shipping

## 🔧 Problema Corrigido

**Erro:** `getNewOrderEmailTemplate` esperava `subtotal` e `shipping`, mas `orderData` não tinha essas propriedades.

**Correção:**
- Adicionado cálculo de `subtotal` (soma dos itens)
- Adicionado cálculo de `shipping` (diferença entre total e subtotal)
- Adicionado `paymentMethod` ao `orderData`
- Simplificado chamada de `getNewOrderEmailTemplate`

## 📤 Enviar para GitHub

Execute estes comandos no **Git Bash**:

```bash
cd /c/Users/victo/Desktop/danubia-nantes-site
git add .
git commit -m "Fix: Adicionar subtotal e shipping ao orderData no webhook"
git push
```

---

## 🚀 Depois de Enviar

1. O Vercel vai detectar automaticamente
2. Vai fazer um novo deploy
3. O build deve funcionar agora! ✅

---

**Correção aplicada!** 🎉

