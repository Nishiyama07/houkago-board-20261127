# HOUKAGO

高校生の「今日の小さな一歩」を応援する掲示板の静的プロトタイプ。

勉強・進路／部活・趣味／学校生活／やってみたいの4カテゴリで、5〜60分の小さな挑戦を探せます。検索、並び替え、投稿、返信、応援、保存、端末内での非表示に対応しています。

**投稿データはlocalStorageに保存され、他の人や別端末とは共有されません。** 初期投稿は架空です。Flask、Blob Storage、Table Storage、画像投稿は実装していません。

## ファイル

```text
requirements.md                    提出用要件定義
public/                            公開されるHTML・CSS・JavaScript・SVG
server.cjs                         静的ファイル配信用Node.jsサーバー
package.json                       起動・構文チェック
.github/workflows/azure-app-service.yml  OIDCによる自動公開設定例
```

## ローカルで動かす

Node.js 24 LTSを使用します。追加のnpm依存はありません。

```powershell
npm start
```

`http://localhost:8080` を開きます。終了はターミナルのCtrl+Cです。構文確認は `npm run check`。

画面だけなら `public/index.html` を開いて確認できますが、localStorageの挙動がブラウザーごとに異なるため、通常はHTTPサーバーを使ってください。

## Azure App Serviceへ公開

公開先は **App Service（Web App）** です。Static Web Appsとは別サービスです。公式手順は [Node.jsの設定](https://learn.microsoft.com/ja-jp/azure/app-service/configure-language-nodejs) と [ZIPのデプロイ](https://learn.microsoft.com/ja-jp/azure/app-service/deploy-zip) を参照してください。

### 初回の環境作成

1. Azure CLIで `az login` を実行し、自分のサブスクリプションを選択します。必要に応じて `az account set --subscription <自分のサブスクリプションID>` を実行します。
2. リソースグループ、Linux App Serviceプラン、Web Appを作成します。以下は作成例です。名前を自分のものに変更し、利用可能なリージョン・料金・クォータを確認してください。

```powershell
$groupName = 'rg-houkago'
$planName = 'plan-houkago'
$appName = '<世界で一意のWeb App名>'
az group create --name $groupName --location japaneast
az appservice plan create --name $planName --resource-group $groupName --is-linux --sku F1
az webapp list-runtimes --os linux
az webapp create --name $appName --resource-group $groupName --plan $planName --runtime 'NODE:24-lts'
az webapp config set --name $appName --resource-group $groupName --startup-file 'node server.cjs'
az webapp update --name $appName --resource-group $groupName --https-only true
```

F1やNode.js 24が対象のサブスクリプション・リージョンで使えることを事前に確認します。F1が作成できない場合も、自動的に有料プランへ切り替えないでください。ランタイム文字列は `az webapp list-runtimes --os linux` の結果を優先します。

### 初回のファイル配信

`houkago-app-service.zip` がある場合は、それをそのまま使えます。自分で作る場合はプロジェクトフォルダーで以下を実行します。

```powershell
Compress-Archive -Path public,server.cjs,package.json -DestinationPath ..\houkago-app-service.zip -Force
az webapp deploy --name $appName --resource-group $groupName --src-path ..\houkago-app-service.zip --type zip
az webapp show --name $appName --resource-group $groupName --query defaultHostName --output tsv
```

ZIP直下は `public/`、`server.cjs`、`package.json` です。フォルダー全体を余分な階層付きでZIPにしないでください。表示されたホスト名へHTTPSで接続し、一覧表示・投稿・再読み込みを確認します。ホスト名は推測せずAzureの実際の出力を使います。

## GitHubへの公開と自動デプロイ

リポジトリは **Public** にします。公開するのはこのプロジェクトのソースだけです。`.env`、発行プロファイル、SASトークン、接続文字列、秘密鍵を入れないでください。

1. Azure PortalのApp Service → デプロイセンターでGitHubと対象リポジトリの`main`を選びます。OIDCによるユーザー割り当てIDの方式を使用します。必要な権限がなければ管理者に依頼します。
2. 同梱ワークフローを使う場合、GitHubの Settings → Secrets and variables → Actions → Variables に、以下を **Repository variables** として設定します。さらにGitHubの`production`環境を作成し、Azure側のフェデレーションのsubjectを `repo:所有者/リポジトリ名:environment:production` と一致させます。ジョブ開始前の条件判定で使うため、以下の値をEnvironment variablesだけに設定しないでください。
   - `AZURE_WEBAPP_NAME`
   - `AZURE_CLIENT_ID`
   - `AZURE_TENANT_ID`
   - `AZURE_SUBSCRIPTION_ID`
3. IDには対象Web Appだけに必要なデプロイ権限を与えます。発行プロファイルや長期パスワードは使用しません。
4. `main`へpushすると構文チェック後に配信します。Azureの値が未設定ならdeployジョブはスキップされます。チェック成功だけでは公開完了ではありません。
5. デプロイセンターが別のワークフローを生成した場合は、二重配信を避けるためどちらか一方を使います。

Microsoft公式の [GitHub ActionsからApp Serviceへのデプロイ](https://learn.microsoft.com/ja-jp/azure/app-service/deploy-github-actions) を参照してください。

## 提出前に

- `requirements.md` のクラス記号・出席番号・氏名を記入する。
- 公開成功後、`requirements.md`のサイトURLとGitHub URLを実際の値にする。
- Teams課題に要件定義ファイル、HTTPSのサイトURL、Public GitHub URLを提出する。
- このプロトタイプでは発展3・5・6・7を達成した扱いにはしない。

## 体験版の利用ルール

本名・学校名・連絡先を書かず、他の人を傷つける内容を投稿しないでください。確認チェックは個人情報の自動検出ではありません。非表示はこのブラウザーだけで動作し、管理者には通報されません。公開運用する共有掲示板には、サーバー保存、認証、通報対応、削除、利用ポリシーなどの追加設計が必要です。
