// Login functionality with validation

// デモ用ユーザーデータベース（本番環境ではバックエンドAPIから取得）
const DEMO_USERS = [
    {
        username: 'demo_user1',
        email: 'user1@example.com',
        password: 'password123', // 本番環境ではハッシュ化
        displayName: 'デモユーザー1',
        role: 'user'
    },
    {
        username: 'demo_admin',
        email: 'admin@footballanalytics.com',
        password: 'admin123', // 本番環境ではハッシュ化
        displayName: '管理者',
        role: 'admin'
    }
];

function handleLogin(event) {
    event.preventDefault();
    
    const usernameOrEmail = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    
    // バリデーション
    if (!usernameOrEmail) {
        showError('ユーザー名またはメールアドレスを入力してください');
        return;
    }
    
    if (!password) {
        showError('パスワードを入力してください');
        return;
    }
    
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.disabled = true;
    loginBtn.textContent = 'ログイン中...';
    
    // デモ版: ローカル認証
    setTimeout(() => {
        const user = DEMO_USERS.find(u => 
            u.username === usernameOrEmail || u.email === usernameOrEmail
        );
        
        if (user && user.password === password) {
            // ログイン成功
            createSession(user, remember);
            window.location.href = 'index.html';
        } else {
            // ログイン失敗
            showError('ユーザー名またはパスワードが正しくありません');
            loginBtn.disabled = false;
            loginBtn.textContent = 'ログイン';
        }
    }, 800);
    
    /* 本番環境での実装例:
    fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            username: usernameOrEmail, 
            password: password 
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            createSession(data.user, remember);
            window.location.href = 'index.html';
        } else {
            showError(data.message || 'ログインに失敗しました');
            loginBtn.disabled = false;
            loginBtn.textContent = 'ログイン';
        }
    })
    .catch(error => {
        showError('サーバーエラーが発生しました');
        loginBtn.disabled = false;
        loginBtn.textContent = 'ログイン';
    });
    */
}

function createSession(user, remember) {
    const session = {
        userId: user.username,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        isAdmin: user.role === 'admin',
        loginTime: new Date().toISOString()
    };
    
    // セッション保存
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('userSession', JSON.stringify(session));
    
    // 最終ログイン時刻を更新（本番環境ではAPIで更新）
    console.log('Session created for:', user.username);
}

function quickLogin(username, isAdmin) {
    const user = DEMO_USERS.find(u => u.username === username);
    
    if (user) {
        createSession(user, false);
        window.location.href = 'index.html';
    } else {
        showError('デモユーザーが見つかりません');
    }
}

function handleGoogleLogin() {
    // Google OAuth 2.0 実装
    alert('Google OAuthログインはバックエンドAPIが必要です。\n\n実装手順:\n1. Google Cloud ConsoleでOAuth認証情報を作成\n2. バックエンドでGoogleトークンを検証\n3. ユーザー情報をデータベースに保存\n4. セッションを作成\n\nデモ環境では「デモ用クイックログイン」をご利用ください。');
    
    /* 本番環境での実装例:
    
    // フロントエンド (login.html):
    <script src="https://accounts.google.com/gsi/client" async defer></script>
    <div id="g_id_onload"
         data-client_id="YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"
         data-callback="handleGoogleCredentialResponse">
    </div>
    
    // JavaScript:
    function handleGoogleCredentialResponse(response) {
        fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                credential: response.credential 
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                createSession(data.user, true);
                window.location.href = 'index.html';
            }
        });
    }
    
    // バックエンド (Node.js + Express):
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    
    app.post('/api/auth/google', async (req, res) => {
        const { credential } = req.body;
        
        try {
            const ticket = await client.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });
            
            const payload = ticket.getPayload();
            const googleId = payload['sub'];
            const email = payload['email'];
            const name = payload['name'];
            
            // ユーザーをDBで検索または作成
            let user = await db.findUserByGoogleId(googleId);
            
            if (!user) {
                user = await db.createUser({
                    googleId: googleId,
                    email: email,
                    displayName: name,
                    authMethod: 'google'
                });
            }
            
            // セッショントークンを生成
            const token = generateJWT(user);
            
            res.json({ 
                success: true, 
                user: user,
                token: token
            });
        } catch (error) {
            res.status(401).json({ 
                success: false, 
                message: '認証に失敗しました' 
            });
        }
    });
    */
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = '⚠️ ' + message;
    errorDiv.classList.add('show');
    
    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 5000);
}

// 既にログイン済みの場合はリダイレクト
window.addEventListener('DOMContentLoaded', () => {
    const session = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (session) {
        // 既にログイン済み
        console.log('Already logged in, redirecting...');
        window.location.href = 'index.html';
    }
});
