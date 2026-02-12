# データベース管理完全ガイド

## 📚 目次
1. [データベースとは](#データベースとは)
2. [システム構成](#システム構成)
3. [データの流れ](#データの流れ)
4. [実際のセットアップ手順](#実際のセットアップ手順)
5. [バックエンドAPI実装](#バックエンドapi実装)
6. [セキュリティ](#セキュリティ)
7. [運用管理](#運用管理)

---

## 📊 データベースとは

### 基本概念
データベースは**データを整理して保存する倉庫**です。

```
例: 図書館
┌─────────────────┐
│  利用者カード  │ ← テーブル（users）
│  ・会員番号    │ ← カラム（id）
│  ・名前        │ ← カラム（name）
│  ・住所        │ ← カラム（address）
└─────────────────┘

各カードが1行（レコード）に対応
```

### なぜデータベースが必要？

**ファイルだけではダメな理由:**
```
❌ ファイル保存の問題:
- users.txt に全ユーザー情報を保存
- 10万人のユーザーから1人を検索 → 遅い
- 同時に複数人が編集 → データ破損のリスク
- バックアップが大変

✅ データベースの利点:
- 高速検索（インデックス）
- 同時アクセス対応（トランザクション）
- データ整合性（制約）
- 自動バックアップ
```

---

## 🏗️ システム構成

### 3層アーキテクチャ

```
┌─────────────────────────────────────┐
│         フロントエンド（ブラウザ）      │
│  login.html, news.html, index.html  │
│  ↓ HTTPリクエスト                    │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│     バックエンドAPI（サーバー）       │
│  Node.js / Python / PHP / Java     │
│  ・認証処理                          │
│  ・ビジネスロジック                  │
│  ・SQLクエリ実行                     │
│  ↓ SQLクエリ                        │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│        データベース（DBMS）           │
│  PostgreSQL / MySQL / SQLite        │
│  ・データ保存                        │
│  ・検索・更新・削除                  │
└─────────────────────────────────────┘
```

### 各層の役割

**1. フロントエンド（クライアント側）**
- ユーザーが見る画面
- JavaScriptで動作
- データベースに**直接アクセスできない**（セキュリティ）

**2. バックエンドAPI（サーバー側）**
- フロントエンドからのリクエストを処理
- データベースとやり取り
- セキュリティチェック

**3. データベース（DBMS）**
- データを保存
- SQLというクエリ言語で操作

---

## 🔄 データの流れ

### ユーザー登録の例

```
【フロントエンド】
ユーザーが登録フォームに入力
  username: "tanaka_taro"
  email: "tanaka@example.com"
  password: "MyPass123"
       ↓
  ボタンをクリック
       ↓
  JavaScriptでPOSTリクエスト送信

【HTTPリクエスト】
POST /api/auth/register
Content-Type: application/json

{
  "username": "tanaka_taro",
  "email": "tanaka@example.com", 
  "password": "MyPass123"
}

【バックエンドAPI】
1. データ受信
2. バリデーション
   - ユーザー名が英数字のみ？
   - パスワードが8文字以上？
3. 重複チェック（DBクエリ）
   SELECT * FROM users WHERE username = 'tanaka_taro'
   → すでに存在する場合はエラー
4. パスワードをハッシュ化
   bcrypt.hash("MyPass123") 
   → "$2b$10$abcd1234..."
5. DBに保存
   INSERT INTO users (username, email, password_hash)
   VALUES ('tanaka_taro', 'tanaka@example.com', '$2b$10$abcd1234...')
6. レスポンス返す

【HTTPレスポンス】
HTTP/1.1 201 Created
Content-Type: application/json

{
  "success": true,
  "message": "登録完了",
  "userId": 123
}

【フロントエンド】
成功メッセージを表示
→ ログインページへ遷移
```

---

## 🛠️ 実際のセットアップ手順

### ステップ1: データベースのインストール

#### PostgreSQLの場合（推奨）

**Windowsの場合:**
```bash
# PostgreSQL公式サイトからダウンロード
https://www.postgresql.org/download/windows/

# インストーラーを実行
# ポート: 5432（デフォルト）
# パスワード: 設定（忘れないこと！）
```

**Macの場合:**
```bash
# Homebrewでインストール
brew install postgresql@15

# 起動
brew services start postgresql@15
```

**Linuxの場合:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# 起動
sudo systemctl start postgresql
```

### ステップ2: データベースを作成

```bash
# PostgreSQLにログイン
psql -U postgres

# データベース作成
CREATE DATABASE football_analytics;

# ユーザー作成
CREATE USER app_user WITH PASSWORD 'secure_password_123';

# 権限付与
GRANT ALL PRIVILEGES ON DATABASE football_analytics TO app_user;

# 終了
\q
```

### ステップ3: テーブルを作成

```bash
# SQLファイルを実行
psql -U app_user -d football_analytics -f schema.sql
```

schema.sqlの内容:
```sql
-- すでに提供したschema.sqlを使用
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    ...
);
```

### ステップ4: 接続確認

```bash
# データベースに接続
psql -U app_user -d football_analytics

# テーブル一覧を表示
\dt

# ユーザーテーブルの構造を確認
\d users

# サンプルデータを挿入
INSERT INTO users (username, email, password_hash, display_name, role)
VALUES ('test_user', 'test@example.com', '$2b$10$hash...', 'テストユーザー', 'user');

# データ確認
SELECT * FROM users;
```

---

## 💻 バックエンドAPI実装

### Node.js + Express の例

#### 1. プロジェクト初期化

```bash
# プロジェクトフォルダ作成
mkdir football-analytics-backend
cd football-analytics-backend

# package.json作成
npm init -y

# 必要なパッケージをインストール
npm install express pg bcrypt jsonwebtoken dotenv cors
npm install --save-dev nodemon
```

#### 2. 環境変数設定（.env）

```.env
# データベース接続情報
DB_HOST=localhost
DB_PORT=5432
DB_NAME=football_analytics
DB_USER=app_user
DB_PASSWORD=secure_password_123

# JWT秘密鍵
JWT_SECRET=your_super_secret_key_change_this

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret

# サーバー設定
PORT=3000
NODE_ENV=development
```

#### 3. データベース接続（db.js）

```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 20, // 最大接続数
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// 接続テスト
pool.on('connect', () => {
    console.log('✅ Database connected');
});

pool.on('error', (err) => {
    console.error('❌ Database error:', err);
});

module.exports = pool;
```

#### 4. ユーザー登録API（routes/auth.js）

```javascript
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../db');

// ユーザー名バリデーション
function validateUsername(username) {
    // 3-20文字、英数字のみ（大文字小文字可）
    const regex = /^[a-zA-Z0-9]{3,20}$/;
    return regex.test(username);
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { username, email, password, displayName } = req.body;
    
    try {
        // 1. バリデーション
        if (!validateUsername(username)) {
            return res.status(400).json({
                success: false,
                message: 'ユーザー名は3-20文字の英数字のみで入力してください'
            });
        }
        
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'パスワードは8文字以上で入力してください'
            });
        }
        
        // 2. 重複チェック
        const checkQuery = `
            SELECT id FROM users 
            WHERE username = $1 OR email = $2
        `;
        const checkResult = await pool.query(checkQuery, [username, email]);
        
        if (checkResult.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'このユーザー名またはメールアドレスは既に使用されています'
            });
        }
        
        // 3. パスワードハッシュ化
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        
        // 4. データベースに保存
        const insertQuery = `
            INSERT INTO users (username, email, password_hash, display_name, role, status)
            VALUES ($1, $2, $3, $4, 'user', 'active')
            RETURNING id, username, email, display_name, created_at
        `;
        
        const insertResult = await pool.query(insertQuery, [
            username,
            email,
            passwordHash,
            displayName || username
        ]);
        
        const newUser = insertResult.rows[0];
        
        // 5. 成功レスポンス
        res.status(201).json({
            success: true,
            message: 'アカウントが作成されました',
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                displayName: newUser.display_name
            }
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'サーバーエラーが発生しました'
        });
    }
});

module.exports = router;
```

#### 5. ログインAPI

```javascript
const jwt = require('jsonwebtoken');

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        // 1. ユーザー検索（ユーザー名またはメールアドレス）
        const query = `
            SELECT id, username, email, password_hash, display_name, role, status
            FROM users
            WHERE username = $1 OR email = $1
        `;
        
        const result = await pool.query(query, [username]);
        
        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'ユーザー名またはパスワードが正しくありません'
            });
        }
        
        const user = result.rows[0];
        
        // 2. アカウント状態チェック
        if (user.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'このアカウントは停止されています'
            });
        }
        
        // 3. パスワード検証
        const passwordValid = await bcrypt.compare(password, user.password_hash);
        
        if (!passwordValid) {
            return res.status(401).json({
                success: false,
                message: 'ユーザー名またはパスワードが正しくありません'
            });
        }
        
        // 4. JWTトークン生成
        const token = jwt.sign(
            { 
                userId: user.id,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' } // 7日間有効
        );
        
        // 5. 最終ログイン時刻を更新
        await pool.query(
            'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
            [user.id]
        );
        
        // 6. 成功レスポンス
        res.json({
            success: true,
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                displayName: user.display_name,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'サーバーエラーが発生しました'
        });
    }
});
```

#### 6. メインサーバー（server.js）

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(cors()); // CORS許可
app.use(express.json()); // JSON解析

// ルート
app.use('/api/auth', authRoutes);

// ヘルスチェック
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

// サーバー起動
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

#### 7. 起動

```bash
# 開発モード（自動再起動）
npm run dev

# 本番モード
npm start
```

---

## 🔒 セキュリティ

### 1. パスワードハッシュ化

```javascript
// ❌ 絶対にやってはいけない
database.save({ password: "MyPassword123" })

// ✅ 正しい方法
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash("MyPassword123", 10);
database.save({ password_hash: hash })

// ハッシュの例
元: "MyPassword123"
↓
ハッシュ: "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
```

### 2. SQLインジェクション対策

```javascript
// ❌ 危険（SQLインジェクション可能）
const query = `SELECT * FROM users WHERE username = '${username}'`;

// ユーザーが username に "'; DROP TABLE users; --" を入力すると...
// → テーブルが削除される！

// ✅ 安全（プリペアドステートメント）
const query = 'SELECT * FROM users WHERE username = $1';
pool.query(query, [username]);
```

### 3. JWT認証

```javascript
// トークン生成
const token = jwt.sign({ userId: 123 }, SECRET_KEY, { expiresIn: '7d' });

// トークン検証ミドルウェア
function authenticateToken(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: '認証が必要です' });
    }
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'トークンが無効です' });
        }
        req.user = user;
        next();
    });
}

// 使用例
app.get('/api/profile', authenticateToken, (req, res) => {
    // req.user にユーザー情報が入っている
    res.json({ userId: req.user.userId });
});
```

---

## 📊 運用管理

### バックアップ

```bash
# PostgreSQLバックアップ
pg_dump -U app_user football_analytics > backup_$(date +%Y%m%d).sql

# リストア
psql -U app_user football_analytics < backup_20240213.sql

# 自動バックアップ（cron）
# crontab -e
0 2 * * * /usr/bin/pg_dump -U app_user football_analytics > /backups/db_$(date +\%Y\%m\%d).sql
```

### モニタリング

```sql
-- アクティブな接続数
SELECT count(*) FROM pg_stat_activity WHERE datname = 'football_analytics';

-- テーブルサイズ
SELECT 
    pg_size_pretty(pg_total_relation_size('users')) as size;

-- 遅いクエリを見つける
SELECT query, mean_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;
```

### パフォーマンス最適化

```sql
-- インデックスの追加
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_articles_author_id ON articles(author_id);
CREATE INDEX idx_articles_views ON articles(views DESC);

-- 統計情報の更新
ANALYZE users;
ANALYZE articles;
```

---

## 🎯 まとめ

データベース管理は以下の流れで行います:

1. **データベースをインストール**（PostgreSQL等）
2. **テーブルを作成**（schema.sql実行）
3. **バックエンドAPIを構築**（Node.js等）
4. **フロントエンドから接続**（fetch API）
5. **セキュリティ対策**（パスワードハッシュ化、JWT等）
6. **運用管理**（バックアップ、モニタリング）

このガイドに従えば、本格的なWebアプリケーションのデータベース管理が実現できます！
