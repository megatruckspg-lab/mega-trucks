# Mega Truck's Acessórios: loja com pedidos e painel do administrador

## O que tem nesta pasta

| Arquivo | Para que serve |
|---|---|
| `index.html` | O site inteiro: loja, carrinho, pedido e painel do administrador |
| `firestore.rules` | Regras de segurança do banco de dados (quem pode ler e escrever) |
| `firebase.json` | Configuração para publicar no Firebase Hosting |

## 1. Testar agora, sem Firebase

Abra o `index.html` no navegador. O site funciona em **modo demonstração**: produtos, pedidos e configurações ficam salvos só naquele navegador.

- Loja: abra o arquivo normalmente.
- Painel do administrador: acrescente `#admin` ao endereço. Em demonstração, use qualquer e-mail e a senha `demo123`.

Na demonstração, ninguém além de você vê as mudanças. Para os clientes verem, siga a parte 2.

## 2. Conectar ao Firebase (para valer)

### 2.1 Criar o projeto
1. Entre em https://console.firebase.google.com com a sua conta Google.
2. Clique em **Adicionar projeto** e dê um nome (por exemplo, `mega-trucks`).

### 2.2 Registrar o app web e colar a configuração
1. Na tela inicial do projeto, clique no ícone **`</>`** (Web) e registre o app.
2. O Firebase mostra um bloco `firebaseConfig` com `apiKey`, `authDomain`, `projectId` e outros campos.
3. Abra o `index.html` em um editor de texto, procure `window.MEGA_CONFIG` no começo do arquivo e troque `firebase: null` pelos seus dados:

```js
window.MEGA_CONFIG = { firebase: {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  appId: "..."
}};
```

A `apiKey` do Firebase não é uma senha. Quem protege os dados são as regras do passo 2.5.

### 2.3 Criar o seu login de administrador
1. No menu, vá em **Authentication**, clique em **Vamos começar** e ative o método **E-mail/senha**.
2. Na aba **Usuários**, clique em **Adicionar usuário** e cadastre o seu e-mail e uma senha forte.
3. Copie o **UID do usuário** dessa conta. Você vai usar no passo 2.5.

### 2.4 Criar o banco de dados
1. No menu, vá em **Firestore Database** e clique em **Criar banco de dados**.
2. Escolha o modo **produção** e uma região próxima (por exemplo, `southamerica-east1`, São Paulo).

### 2.5 Publicar as regras de segurança
1. Abra o `firestore.rules`, troque `COLE_AQUI_O_UID_DO_ADMINISTRADOR` pelo UID copiado no passo 2.3 e salve.
2. No Firestore, abra a aba **Regras**, apague o conteúdo, cole o do `firestore.rules` e clique em **Publicar**.

Com isso, qualquer pessoa vê o catálogo e cria pedidos, mas só a sua conta altera produtos, lê pedidos e muda configurações.

### 2.6 Publicar o site
1. Instale o Node.js (https://nodejs.org).
2. No terminal, dentro desta pasta:

```
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy
```

3. O comando mostra o endereço do site, algo como `https://seu-projeto.web.app`. O painel fica em `https://seu-projeto.web.app/#admin`.

## 3. Usando o painel

- **Pedidos:** cada pedido novo aparece no topo, com cliente, itens, endereço, forma de pagamento e total. Mude a situação (novo, em separação, pronto, concluído, cancelado). Com o painel aberto, os pedidos chegam sozinhos.
- **Produtos:** crie, edite e exclua produtos, com título, preço, categoria, referência, estoque e foto. O botão "Mostrar na loja" oculta um item sem apagá-lo. As mudanças aparecem para os clientes na hora.
- **Configurações:** número do WhatsApp da loja e a chave "Aceitando pedidos", que fecha a loja temporariamente.

## 4. Pontos de atenção

- **Fotos:** o site reduz cada foto para no máximo 900 px e guarda dentro do próprio produto no Firestore. Isso evita usar o Firebase Storage, mas pede fotos de tamanho razoável.
- **Total do pedido:** o valor é calculado no navegador do cliente. Ao aceitar um pedido, confira se o total bate com os preços do catálogo.
- **Pagamento:** não há pagamento online. O cliente escolhe Pix, cartão ou dinheiro, e o pagamento acontece na retirada ou na entrega. O frete é combinado com o cliente pelo WhatsApp.
- **Aviso de novo pedido:** o painel mostra "(1 novo)" na aba Pedidos, mas não envia notificação para o celular.
- **Segurança extra:** em Authentication > Configurações, desative o cadastro de novos usuários, se essa opção estiver disponível no seu projeto. As regras já impedem que outras contas leiam pedidos ou alterem produtos.

## 5. Dados legais e privacidade

- Os dados da empresa (razão social, CNPJ, endereço, telefone e e-mail) ficam no objeto `EMPRESA`, no `index.html`. Eles aparecem no rodapé e nas páginas legais. Confira com o contador e preencha o e-mail, se houver.
- As páginas legais abrem pelo rodapé e pelos endereços `#privacidade`, `#termos` e `#trocas`. São modelos: peça a um advogado para revisar antes de considerar definitivos.
- O site não usa Google Analytics nem pixels. Se um dia incluir alguma ferramenta de estatística ou propaganda, será preciso pedir consentimento antes de ativá-la e atualizar a Política de privacidade.
- Use só fotos de produtos que sejam da loja ou que o fornecedor autorize usar.

## 7. Visualize no seu caminhão (3D)

- Fica na página inicial e no botão "Visualizar no caminhão" de cada produto. Só aparece para produtos com a visualização ativada no painel.
- No painel, ao editar um produto, use o bloco **Visualize no seu caminhão**: ative, escolha o local de instalação e, se quiser, marque o ponto exato no caminhão, o ângulo e a aproximação. Use "Pré-visualizar" para conferir antes de salvar.
- Só cadastre locais que vocês confirmaram. O site nunca inventa onde um produto é instalado: sem local cadastrado, o produto não aparece no 3D.
- O caminhão é feito em código (arquivo `3d/visualizador.js`, função `montarCaminhao`). Para trocar por um modelo realista, é preciso um arquivo `.glb` com cabine interna e a porta do motorista separada; os pontos de instalação dos locais ficam na lista `ZONES` do mesmo arquivo.
- Modelos 3D de produtos (`.glb`) podem ser colocados na pasta `modelos/` do repositório e informados no painel como `/modelos/nome.glb`. Prefira arquivos comprimidos (gltfpack com Meshopt) e com menos de 2 MB.
- O Three.js fica dentro do próprio site, na pasta `3d/vendor` (licença MIT), e só é baixado quando o cliente chega na seção 3D.

## 8. Hospedagem (Cloudflare)

O site fica na Cloudflare (Workers, plano gratuito, permite uso comercial): https://mega.truckss.workers.dev. A cada mudança na branch `main` do GitHub, a Cloudflare publica sozinha. As configurações estão em `wrangler.jsonc`, e os arquivos que não devem ficar públicos estão listados em `.assetsignore`. Produtos, pedidos e login continuam no Firebase.

## 9. Google (busca)

- `robots.txt` libera o site para os buscadores e aponta o `sitemap.xml`.
- O `index.html` tem título, descrição, imagem de compartilhamento e os dados da loja no formato que o Google lê (schema.org, tipo AutoPartsStore).
- Se o endereço do site mudar (por exemplo, para um domínio próprio), troque o endereço em `robots.txt`, `sitemap.xml` e no topo do `index.html` (canonical, og:url, og:image e o bloco ld+json).
- Para o Google Search Console, use a verificação por "Tag HTML": cole a tag no topo do `index.html`, logo abaixo da linha `<meta charset="utf-8">`.

## 10. Leitura por buscadores e ferramentas de IA

A loja monta os produtos com JavaScript. Para quem não roda JavaScript (alguns robôs de busca e ferramentas de IA), o arquivo `src/worker.js` acrescenta na página inicial a lista de produtos ativos em HTML simples (dentro de `<noscript>`) e em dados estruturados (schema.org ItemList). Os dados vêm do Firestore (só nome, preço, categoria, veículo e descrição, sem fotos) e ficam em cache por 10 minutos. O visual do site não muda.
