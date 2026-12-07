# 84 Aprendiz

Aplicação web de aprendizagem conversacional, com interface em português, tema verde/grafite e suporte inicial a histórico local e ditado por voz.

## Estado atual

Esta é a primeira base publicada no repositório. A interface funciona no navegador, mas **a inteligência artificial ainda não está ligada**. As respostas atuais são apenas uma mensagem informativa. O histórico fica guardado no armazenamento local do navegador/dispositivo.

## Estrutura

- `index.html` — estrutura da aplicação.
- `style.css` — visual responsivo para computador e telemóvel.
- `app.js` — conversas locais, saudação por horário, pesquisa, tema e ditado por voz.

## Executar

Abra `index.html` num navegador ou publique o repositório com GitHub Pages.

## Próximas etapas

1. Criar um backend seguro para receber as mensagens.
2. Ligar o backend ao AI Horde usando uma chave guardada como segredo no servidor.
3. Implementar autenticação e sincronização de histórico para contas.
4. Testar a versão móvel e preparar a publicação como aplicação Android.

## Segurança

Nunca coloque chaves de API em `app.js`, `index.html`, ficheiros públicos ou no APK. Como a chave anteriormente partilhada foi exposta numa conversa, gere uma nova antes de integrar o serviço e guarde-a apenas como segredo do backend.
