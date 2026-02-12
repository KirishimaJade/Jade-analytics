# Football Analytics Platform - データベース設計書

## 概要
このドキュメントは、Football Analytics Platformのデータベース構造を定義します。
使用DB: PostgreSQL / MySQL / SQLite

---

## テーブル一覧

### 1. users（ユーザー）
ユーザーアカウント情報を管理

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | ユーザーID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | ユーザー名 |
| email | VARCHAR(255) | UNIQUE, NOT NULL | メールアドレス |
| password_hash | VARCHAR(255) | NOT NULL | パスワードハッシュ（bcrypt） |
| display_name | VARCHAR(100) | NULL | 表示名 |
| role | ENUM('user', 'admin') | DEFAULT 'user' | ユーザー権限 |
| status | ENUM('active', 'suspended', 'deleted') | DEFAULT 'active' | アカウント状態 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新日時 |
| last_login_at | TIMESTAMP | NULL | 最終ログイン日時 |

**インデックス:**
- `idx_username` ON username
- `idx_email` ON email
- `idx_status` ON status

---

### 2. articles（記事）
ユーザーが投稿した記事を管理

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | 記事ID |
| author_id | INTEGER | FOREIGN KEY (users.id), NOT NULL | 投稿者ID |
| title | VARCHAR(255) | NOT NULL | 記事タイトル |
| content | TEXT | NOT NULL | 記事本文 |
| views | INTEGER | DEFAULT 0 | 閲覧数 |
| status | ENUM('draft', 'published', 'deleted') | DEFAULT 'published' | 公開状態 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新日時 |
| published_at | TIMESTAMP | NULL | 公開日時 |

**インデックス:**
- `idx_author_id` ON author_id
- `idx_status` ON status
- `idx_created_at` ON created_at DESC
- `idx_views` ON views DESC

**外部キー制約:**
- `fk_articles_author` FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE

---

### 3. tags（タグ）
記事のタグマスタ

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | タグID |
| name | VARCHAR(50) | UNIQUE, NOT NULL | タグ名 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |

**インデックス:**
- `idx_name` ON name

---

### 4. article_tags（記事タグ中間テーブル）
記事とタグの多対多関係を管理

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | ID |
| article_id | INTEGER | FOREIGN KEY (articles.id), NOT NULL | 記事ID |
| tag_id | INTEGER | FOREIGN KEY (tags.id), NOT NULL | タグID |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |

**インデックス:**
- `idx_article_tag` UNIQUE ON (article_id, tag_id)
- `idx_tag_id` ON tag_id

**外部キー制約:**
- `fk_article_tags_article` FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
- `fk_article_tags_tag` FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE

---

### 5. article_files（記事添付ファイル）
記事に添付されたファイル情報を管理

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | ファイルID |
| article_id | INTEGER | FOREIGN KEY (articles.id), NOT NULL | 記事ID |
| filename | VARCHAR(255) | NOT NULL | ファイル名 |
| original_filename | VARCHAR(255) | NOT NULL | 元のファイル名 |
| file_path | VARCHAR(500) | NOT NULL | ファイルパス |
| file_size | INTEGER | NOT NULL | ファイルサイズ（バイト） |
| mime_type | VARCHAR(100) | NOT NULL | MIMEタイプ |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | アップロード日時 |

**インデックス:**
- `idx_article_id` ON article_id

**外部キー制約:**
- `fk_article_files_article` FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE

---

### 6. csv_uploads（CSVアップロード履歴）
アップロードされたCSVファイルの履歴

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | アップロードID |
| user_id | INTEGER | FOREIGN KEY (users.id), NOT NULL | ユーザーID |
| filename | VARCHAR(255) | NOT NULL | ファイル名 |
| file_path | VARCHAR(500) | NOT NULL | ファイルパス |
| file_size | INTEGER | NOT NULL | ファイルサイズ |
| row_count | INTEGER | NULL | 行数 |
| column_count | INTEGER | NULL | 列数 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | アップロード日時 |

**インデックス:**
- `idx_user_id` ON user_id
- `idx_created_at` ON created_at DESC

**外部キー制約:**
- `fk_csv_uploads_user` FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

---

### 7. analysis_results（分析結果）
AI分析結果を保存

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | 分析ID |
| user_id | INTEGER | FOREIGN KEY (users.id), NOT NULL | ユーザーID |
| csv_upload_id | INTEGER | FOREIGN KEY (csv_uploads.id), NULL | CSVアップロードID |
| template_type | VARCHAR(50) | NOT NULL | テンプレートタイプ |
| analysis_data | JSON/TEXT | NOT NULL | 分析結果（JSON） |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 分析実行日時 |

**インデックス:**
- `idx_user_id` ON user_id
- `idx_csv_upload_id` ON csv_upload_id
- `idx_created_at` ON created_at DESC

**外部キー制約:**
- `fk_analysis_results_user` FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
- `fk_analysis_results_csv` FOREIGN KEY (csv_upload_id) REFERENCES csv_uploads(id) ON DELETE SET NULL

---

### 8. user_settings（ユーザー設定）
ユーザーごとの設定情報

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | 設定ID |
| user_id | INTEGER | FOREIGN KEY (users.id), UNIQUE, NOT NULL | ユーザーID |
| notify_new_features | BOOLEAN | DEFAULT TRUE | 新機能通知 |
| notify_new_articles | BOOLEAN | DEFAULT TRUE | 新記事通知 |
| notify_analysis_complete | BOOLEAN | DEFAULT FALSE | 分析完了通知 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |
| updated_at | TIMESTAMP | ON UPDATE CURRENT_TIMESTAMP | 更新日時 |

**インデックス:**
- `idx_user_id` UNIQUE ON user_id

**外部キー制約:**
- `fk_user_settings_user` FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

---

### 9. sessions（セッション）
ログインセッション管理

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | VARCHAR(255) | PRIMARY KEY | セッションID |
| user_id | INTEGER | FOREIGN KEY (users.id), NOT NULL | ユーザーID |
| ip_address | VARCHAR(45) | NULL | IPアドレス |
| user_agent | TEXT | NULL | ユーザーエージェント |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 作成日時 |
| expires_at | TIMESTAMP | NOT NULL | 有効期限 |
| last_activity | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 最終アクティビティ |

**インデックス:**
- `idx_user_id` ON user_id
- `idx_expires_at` ON expires_at

**外部キー制約:**
- `fk_sessions_user` FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE

---

## ER図（テキスト表現）

```
users (1) ----< (*) articles
users (1) ----< (*) csv_uploads
users (1) ----< (*) analysis_results
users (1) ---- (1) user_settings
users (1) ----< (*) sessions

articles (*) ----< (*) tags (through article_tags)
articles (1) ----< (*) article_files

csv_uploads (1) ----< (*) analysis_results
```

---

## 初期データ

### デフォルト管理者アカウント
```sql
INSERT INTO users (username, email, password_hash, display_name, role) 
VALUES ('admin', 'admin@example.com', '$2b$10$hash...', '管理者', 'admin');
```

### デフォルトタグ
```sql
INSERT INTO tags (name) VALUES 
('データ分析'),
('活用ガイド'),
('トレンド'),
('分析手法'),
('ベストプラクティス'),
('チュートリアル');
```

---

## セキュリティ考慮事項

1. **パスワード**: bcryptでハッシュ化（コスト係数10以上）
2. **セッション**: ランダムな255文字のトークン、有効期限設定
3. **SQL注入対策**: プリペアドステートメント使用
4. **XSS対策**: 出力時にエスケープ処理
5. **ファイルアップロード**: MIMEタイプ検証、ファイルサイズ制限

---

## パフォーマンス最適化

1. 適切なインデックス設定（上記参照）
2. 閲覧数の多い記事のキャッシュ
3. ページネーション実装（LIMIT/OFFSET）
4. 定期的なセッションクリーンアップ（cron job）

---

## バックアップ戦略

1. **日次**: 全データベースの完全バックアップ
2. **時間毎**: トランザクションログバックアップ
3. **保存期間**: 30日間
4. **テスト**: 月次リストアテスト実施
