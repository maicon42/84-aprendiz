# 84 Aprendiz

Aplicação web de aprendizagem conversacional, com interface em português, tema verde/grafite, histórico local e ditado por voz.

## Estado desta versão

A interface está preparada para conversar com a Google Gemma 4 26B A4B IT, através da OpenRouter. A chave da OpenRouter fica exclusivamente no servidor Cloudflare Worker, nunca no navegador, no GitHub ou no APK.

## Estrutura

- index.html — estrutura da aplicação e configuração pública do endereço do Worker.
- style.css — visual responsivo, tipografia Times New Roman e animação de entrada.
- app.js — conversas, histórico local, formatação das respostas e ligação ao Worker.
- worker/src/index.js — servidor seguro que encaminha as mensagens para a OpenRouter.
- worker/wrangler.toml — configuração de publicação do Worker.

## Configuração do servidor

1. Crie uma conta em https://openrouter.ai/ e gere uma chave de API.
2. Crie um Worker na Cloudflare com o nome 84-aprendiz-api.
3. Publique o conteúdo de worker/src/index.js no Worker.
4. Nas definições do Worker, adicione o segredo OPENROUTER_API_KEY com a chave criada na OpenRouter.
5. Adicione a variável ALLOWED_ORIGINS com a origem do site, por exemplo https://maicon42.github.io. A origem não deve incluir o caminho /84-aprendiz.
6. Publique o Worker e copie o endereço terminado em .workers.dev.
7. Em index.html, substitua o valor vazio de window.APP_CONFIG.API_URL pelo endereço completo do Worker, por exemplo https://84-aprendiz-api.SUBDOMINIO.workers.dev.
8. Guarde e publique novamente o site.

## Modelo

O Worker usa google/gemma-4-26b-a4b-it:free. A disponibilidade e os limites do plano gratuito dependem da OpenRouter e podem mudar.

## Segurança

- Nunca coloque OPENROUTER_API_KEY em index.html, app.js, GitHub ou no APK.
- Se uma chave já tiver sido exposta, revogue-a e crie outra.
- O Worker limita o tamanho e a quantidade de mensagens aceites e só responde a origens autorizadas por CORS. CORS não substitui autenticação nem proteção contra abuso; para uma aplicação pública com muitos utilizadores, acrescente controlo de utilização no servidor.
- O histórico desta versão continua guardado localmente no dispositivo/navegador.

## Executar localmente

Abra index.html num servidor local (por exemplo, Live Server). Para testes locais, inclua http://localhost:5500 em ALLOWED_ORIGINS no Worker.
