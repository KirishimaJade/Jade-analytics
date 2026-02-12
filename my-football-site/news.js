// Global State
let articles = [];
let currentFilter = 'all';
let editingArticleId = null;
let availableTags = ['データ分析', '活用ガイド', 'トレンド', '分析手法', 'ベストプラクティス', 'チュートリアル'];
let selectedTags = [];
let currentUser = 'user1';
let isAdmin = false;
let articleFiles = [];
let currentPage = 1;
const articlesPerPage = 20;

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initializeArticles();
    renderTagSelector();
    
    // File upload handler
    const fileInput = document.getElementById('articleFile');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileChange);
    }
});

// Get first 3 lines
function getPreview(content) {
    const lines = content.split('\n').filter(line => line.trim());
    return lines.slice(0, 3).join('\n');
}

// Initialize articles
function initializeArticles() {
    articles = [
        {
            id: 1,
            author: 'admin',
            tags: ['データ分析'],
            title: 'xGとは？期待ゴール値を理解する完全ガイド',
            content: '期待ゴール（xG）は現代サッカー分析において最も重要な指標の一つです。\n\nこの記事では、xGの基本概念、計算方法、そして実践的な活用方法を詳しく解説します。\n\nxGは各シュートの状況（位置、角度、ディフェンスの数など）から、そのシュートがゴールになる確率を0から1の数値で表します。例えば、ペナルティキックのxGは約0.76です。',
            date: '2024年2月5日',
            views: 245,
            files: []
        },
        {
            id: 2,
            author: 'user1',
            tags: ['活用ガイド', 'チュートリアル'],
            title: 'CSVデータの準備と最適化：分析精度を高めるテクニック',
            content: '質の高い分析は、質の高いデータから始まります。\n\nCSVファイルの正しい準備方法、データクリーニングのポイント、そしてよくあるエラーとその対処法を紹介します。\n\nまず重要なのは、列名を英語で統一すること。Player, Goals, Assistsのように明確な名前を使いましょう。',
            date: '2024年2月3日',
            views: 189,
            files: []
        },
        {
            id: 3,
            author: 'user2',
            tags: ['トレンド', 'データ分析'],
            title: 'プレミアリーグ2024/25：データで見る戦術革命',
            content: '今シーズンのプレミアリーグで見られる戦術的トレンドをデータで分析します。\n\nプレッシング強度、ポゼッションスタイル、攻撃パターンの最新動向を解説します。\n\n特に注目すべきは、ハイプレスの効率化です。トップチームは無駄なプレスを減らし、より効果的な場面でのプレスを選択しています。',
            date: '2024年2月1日',
            views: 312,
            files: []
        }
    ];
    updateTagFilters();
    renderArticles();
}

// User Management
function switchUser(username, admin) {
    currentUser = username;
    isAdmin = admin;
    document.getElementById('currentUsername').textContent = username;
    document.getElementById('userRole').textContent = admin ? '管理者' : '一般';
    document.getElementById('userRole').style.background = admin ? 'rgba(255, 215, 0, 0.2)' : 'rgba(0, 212, 170, 0.15)';
    renderArticles();
}

// Modal
function openArticleModal(articleId) {
    const article = articles.find(a => a.id === articleId);
    if (!article) return;

    article.views++;

    const canEdit = article.author === currentUser || isAdmin;
    const authorBadge = article.author === 'admin' ? 
        '<span style="background: rgba(255, 215, 0, 0.2); color: #ffd700; padding: 3px 8px; border-radius: 10px; font-size: 11px; margin-left: 8px;">管理者</span>' : 
        `<span style="color: var(--color-gray); font-size: 13px; margin-left: 8px;">by ${article.author}</span>`;

    const filesSection = article.files && article.files.length > 0 ? `
        <div style="margin-top: 30px; padding-top: 30px; border-top: 1px solid var(--color-gray-dark);">
            <h4 style="color: var(--color-jade); font-size: 16px; margin-bottom: 15px;">📎 添付ファイル</h4>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                ${article.files.map(file => `
                    <div style="background: rgba(0, 212, 170, 0.1); padding: 10px 16px; border-radius: 8px;">
                        <span style="color: var(--color-jade); font-size: 14px;">${file.name}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    const editButtons = canEdit ? `
        <div style="display: flex; gap: 10px; margin-top: 30px; padding-top: 30px; border-top: 1px solid var(--color-gray-dark);">
            <button onclick="closeArticleModal(); showArticleEditor(${article.id})" class="btn">編集</button>
            <button onclick="closeArticleModal(); deleteArticle(${article.id})" class="btn btn-secondary" style="color: #ff4d4d; border-color: #ff4d4d;">削除</button>
        </div>
    ` : '';

    document.getElementById('modalContent').innerHTML = `
        <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px;">
            ${article.tags.map(tag => 
                `<span class="news-tag">${tag}</span>`
            ).join('')}
        </div>
        <h2 style="color: #fff; font-size: 28px; margin-bottom: 10px; line-height: 1.3;">${article.title}${authorBadge}</h2>
        <div style="display: flex; gap: 20px; color: var(--color-gray); font-size: 13px; margin-bottom: 30px;">
            <span>${article.date}</span>
            <span>👁️ ${article.views} 閲覧</span>
        </div>
        <div style="color: var(--color-gray-light); font-size: 16px; line-height: 1.8; white-space: pre-wrap;">
            ${article.content}
        </div>
        ${filesSection}
        ${editButtons}
    `;

    document.getElementById('articleModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
    renderArticles();
}

function closeArticleModal() {
    document.getElementById('articleModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Tag Management
function updateTagFilters() {
    const container = document.getElementById('tagFilters');
    container.innerHTML = `
        <button class="tag-filter active" data-tag="all" onclick="filterByTag('all')">すべて</button>
        ${availableTags.map(tag => 
            `<button class="tag-filter" data-tag="${tag}" onclick="filterByTag('${tag}')">${tag}</button>`
        ).join('')}
    `;
}

function renderTagSelector() {
    const container = document.getElementById('tagSelector');
    if (!container) return;
    
    container.innerHTML = availableTags.map(tag => {
        const isSelected = selectedTags.includes(tag);
        return `
            <button onclick="toggleTag('${tag}')" 
                style="padding: 8px 16px; background: ${isSelected ? 'var(--color-jade)' : 'var(--color-gray-dark)'}; 
                color: ${isSelected ? 'var(--color-black)' : 'var(--color-gray-light)'}; 
                border: 1px solid ${isSelected ? 'var(--color-jade)' : 'var(--color-gray-dark)'}; 
                border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer; 
                font-family: var(--font-main); transition: all 0.3s;">
                ${tag} ${isSelected ? '✓' : ''}
            </button>
        `;
    }).join('');
}

function toggleTag(tag) {
    if (selectedTags.includes(tag)) {
        selectedTags = selectedTags.filter(t => t !== tag);
    } else {
        selectedTags.push(tag);
    }
    renderTagSelector();
}

function addNewTag() {
    const input = document.getElementById('newTagInput');
    const newTag = input.value.trim();
    
    if (!newTag) {
        alert('タグ名を入力してください');
        return;
    }
    
    if (availableTags.includes(newTag)) {
        alert('このタグは既に存在します');
        return;
    }
    
    availableTags.push(newTag);
    selectedTags.push(newTag);
    input.value = '';
    renderTagSelector();
    updateTagFilters();
    alert(`タグ「${newTag}」を追加しました`);
}

// File handling
function handleFileChange(e) {
    const files = Array.from(e.target.files);
    articleFiles = files;
    
    const preview = document.getElementById('filePreview');
    preview.innerHTML = files.map((file, index) => `
        <div style="background: var(--color-gray-dark); padding: 10px 15px; border-radius: 8px; display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 20px;">📎</span>
            <span style="color: var(--color-gray-light); font-size: 13px;">${file.name}</span>
        </div>
    `).join('');
}

// Article Editor
function showArticleEditor(articleId = null) {
    const editor = document.getElementById('articleEditor');
    editor.style.display = 'block';
    editor.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (articleId) {
        const article = articles.find(a => a.id === articleId);
        if (article) {
            if (article.author !== currentUser && !isAdmin) {
                alert('この記事を編集する権限がありません');
                editor.style.display = 'none';
                return;
            }
            
            editingArticleId = articleId;
            document.getElementById('articleTitle').value = article.title;
            document.getElementById('articleContent').value = article.content;
            selectedTags = [...article.tags];
            renderTagSelector();
            document.querySelector('#articleEditor h2').textContent = '記事を編集';
        }
    } else {
        editingArticleId = null;
        document.getElementById('articleTitle').value = '';
        document.getElementById('articleContent').value = '';
        document.getElementById('articleFile').value = '';
        document.getElementById('filePreview').innerHTML = '';
        selectedTags = [];
        articleFiles = [];
        renderTagSelector();
        document.querySelector('#articleEditor h2').textContent = '新規記事を作成';
    }
}

function hideArticleEditor() {
    document.getElementById('articleEditor').style.display = 'none';
    editingArticleId = null;
    selectedTags = [];
    articleFiles = [];
}

function saveArticle() {
    const title = document.getElementById('articleTitle').value.trim();
    const content = document.getElementById('articleContent').value.trim();

    if (!title || !content) {
        alert('タイトルと本文を入力してください');
        return;
    }

    if (selectedTags.length === 0) {
        alert('少なくとも1つのタグを選択してください');
        return;
    }

    const now = new Date();
    const date = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

    const files = articleFiles.map(f => ({
        name: f.name,
        size: f.size,
        type: f.type
    }));

    if (editingArticleId) {
        const article = articles.find(a => a.id === editingArticleId);
        if (article) {
            if (article.author !== currentUser && !isAdmin) {
                alert('この記事を編集する権限がありません');
                return;
            }
            article.title = title;
            article.tags = [...selectedTags];
            article.content = content;
            if (files.length > 0) {
                article.files = files;
            }
        }
    } else {
        const newArticle = {
            id: Date.now(),
            author: currentUser,
            tags: [...selectedTags],
            title,
            content,
            date,
            views: 0,
            files
        };
        articles.unshift(newArticle);
    }

    hideArticleEditor();
    updateTagFilters();
    currentPage = 1;
    renderArticles();
    alert(editingArticleId ? '記事を更新しました！' : '記事を投稿しました！');
}

function deleteArticle(articleId) {
    const article = articles.find(a => a.id === articleId);
    if (!article) return;

    if (article.author !== currentUser && !isAdmin) {
        alert('この記事を削除する権限がありません');
        return;
    }

    if (confirm('この記事を削除しますか？')) {
        articles = articles.filter(a => a.id !== articleId);
        currentPage = 1;
        renderArticles();
    }
}

// Filtering
function filterByTag(tag) {
    currentFilter = tag;
    currentPage = 1;
    document.querySelectorAll('.tag-filter').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tag="${tag}"]`)?.classList.add('active');
    renderArticles();
}

function filterArticles() {
    currentPage = 1;
    renderArticles();
}

function clearFilters() {
    document.getElementById('searchInput').value = '';
    currentFilter = 'all';
    currentPage = 1;
    document.querySelectorAll('.tag-filter').forEach(btn => btn.classList.remove('active'));
    document.querySelector('[data-tag="all"]').classList.add('active');
    renderArticles();
}

function goToPage(page) {
    currentPage = page;
    renderArticles();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Render Articles
function renderArticles() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    let filtered = articles;

    if (currentFilter !== 'all') {
        filtered = filtered.filter(a => a.tags.includes(currentFilter));
    }

    if (searchTerm) {
        filtered = filtered.filter(a => 
            a.title.toLowerCase().includes(searchTerm) ||
            a.content.toLowerCase().includes(searchTerm) ||
            a.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }

    filtered.sort((a, b) => b.views - a.views);

    const totalPages = Math.ceil(filtered.length / articlesPerPage);
    const startIndex = (currentPage - 1) * articlesPerPage;
    const endIndex = startIndex + articlesPerPage;
    const paginatedArticles = filtered.slice(startIndex, endIndex);

    const container = document.getElementById('articlesList');
    const noResults = document.getElementById('noResults');
    const pagination = document.getElementById('pagination');

    if (filtered.length === 0) {
        container.innerHTML = '';
        pagination.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';
    
    container.innerHTML = paginatedArticles.map(article => {
        const canEdit = article.author === currentUser || isAdmin;
        const authorBadge = article.author === 'admin' ? 
            '<span style="background: rgba(255, 215, 0, 0.2); color: #ffd700; padding: 3px 8px; border-radius: 10px; font-size: 11px; margin-left: 8px;">管理者</span>' : 
            `<span style="color: var(--color-gray); font-size: 13px; margin-left: 8px;">by ${article.author}</span>`;
        
        const preview = getPreview(article.content);

        return `
            <div class="news-card" onclick="openArticleModal(${article.id})">
                <div style="margin-bottom: 15px;">
                    ${article.tags.map(tag => `<span class="news-tag">${tag}</span>`).join('')}
                </div>
                <h3 class="news-title">${article.title}${authorBadge}</h3>
                <p class="news-excerpt">${preview}...</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
                    <div style="display: flex; gap: 15px;">
                        <p class="news-date">${article.date}</p>
                        <p class="news-date">👁️ ${article.views} 閲覧</p>
                    </div>
                    ${canEdit ? `
                        <div style="display: flex; gap: 10px;" onclick="event.stopPropagation()">
                            <button onclick="showArticleEditor(${article.id})" class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">
                                編集
                            </button>
                            <button onclick="deleteArticle(${article.id})" class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px; color: #ff4d4d; border-color: #ff4d4d;">
                                削除
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');

    if (totalPages > 1) {
        let paginationHTML = '';
        
        if (currentPage > 1) {
            paginationHTML += `<button onclick="goToPage(${currentPage - 1})" class="btn btn-secondary">← 前へ</button>`;
        }
        
        paginationHTML += `<span style="color: var(--color-gray-light); font-size: 14px;">ページ ${currentPage} / ${totalPages}</span>`;
        
        if (currentPage < totalPages) {
            paginationHTML += `<button onclick="goToPage(${currentPage + 1})" class="btn btn-secondary">次へ →</button>`;
        }
        
        pagination.innerHTML = paginationHTML;
    } else {
        pagination.innerHTML = '';
    }
}
