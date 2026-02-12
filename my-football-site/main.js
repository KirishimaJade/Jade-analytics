// Global State
let csvData = [];
let csvHeaders = [];
let currentFile = '';

// File Upload
document.addEventListener('DOMContentLoaded', () => {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');

    if (uploadArea && fileInput) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.name.endsWith('.csv')) {
                processFile(file);
            }
        });

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) processFile(file);
        });
    }
});

function processFile(file) {
    currentFile = file.name;
    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
            csvData = results.data;
            csvHeaders = results.meta.fields;
            showTemplateSelection();
        }
    });
}

function showTemplateSelection() {
    document.getElementById('step-upload').style.display = 'none';
    document.getElementById('step-templates').style.display = 'block';
    document.getElementById('csvFileName').textContent = currentFile;
    document.getElementById('csvInfo').textContent = `${csvData.length}行 × ${csvHeaders.length}列`;
}

function resetToUpload() {
    document.getElementById('step-upload').style.display = 'block';
    document.getElementById('step-templates').style.display = 'none';
    document.getElementById('step-results').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

function backToTemplates() {
    document.getElementById('step-templates').style.display = 'block';
    document.getElementById('step-results').style.display = 'none';
}

async function executeTemplate(templateType) {
    const templates = {
        'player-comparison': '選手比較分析',
        'team-performance': 'チームパフォーマンス',
        'match-trends': '試合別推移分析',
        'position-comparison': 'ポジション別比較'
    };

    const prompts = {
        'player-comparison': '得点上位10選手のゴール数、アシスト数、出場時間を比較する棒グラフを作成',
        'team-performance': 'チーム別の平均ゴール数と平均アシスト数を比較する棒グラフを作成',
        'match-trends': '主要選手のパフォーマンス推移を折れ線グラフで表示',
        'position-comparison': 'ポジション別の平均統計を比較する棒グラフを作成'
    };

    document.getElementById('step-templates').style.display = 'none';
    document.getElementById('step-results').style.display = 'block';
    document.getElementById('currentTemplateName').textContent = `テンプレート: ${templates[templateType]}`;
    document.getElementById('analysisLoading').classList.add('active');
    document.getElementById('analysisResults').innerHTML = '';

    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 4000,
                messages: [{
                    role: 'user',
                    content: `サッカーデータの分析アシスタントとして、以下のデータを分析してChart.jsで描画可能なグラフを提案してください。

データ: ${csvData.length}行 × ${csvHeaders.length}列
列: ${csvHeaders.join(', ')}
サンプル: ${JSON.stringify(csvData.slice(0, 3), null, 2)}

分析要求: ${prompts[templateType]}

JSON形式で応答してください:
{
  "insights": "主要な洞察（3-5文）",
  "charts": [{
    "type": "bar/line/scatter/radar",
    "title": "タイトル",
    "description": "説明",
    "data": {
      "labels": [],
      "datasets": [{"label": "名前", "data": [], "backgroundColor": "#00d4aa", "borderColor": "#00d4aa"}]
    },
    "options": {
      "responsive": true,
      "plugins": {"legend": {"labels": {"color": "#9a9a9a"}}, "title": {"display": true, "text": "タイトル", "color": "#fff"}},
      "scales": {"x": {"ticks": {"color": "#9a9a9a"}}, "y": {"ticks": {"color": "#9a9a9a"}}}
    }
  }]
}`
                }]
            })
        });

        const data = await response.json();
        const content = data.content[0].text;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        
        if (!jsonMatch) throw new Error('無効な応答');
        
        const analysis = JSON.parse(jsonMatch[0]);
        displayAnalysis(analysis);

    } catch (error) {
        document.getElementById('analysisResults').innerHTML = `
            <div class="card" style="border-color: #ff4d4d; background: rgba(255, 77, 77, 0.1);">
                <h3 style="color: #ff4d4d;">エラー</h3>
                <p>${error.message}</p>
            </div>
        `;
    } finally {
        document.getElementById('analysisLoading').classList.remove('active');
    }
}

function displayAnalysis(analysis) {
    let html = `
        <div class="insight-box">
            <h3>📊 分析結果</h3>
            <p>${analysis.insights}</p>
        </div>
    `;

    analysis.charts.forEach((chart, i) => {
        const id = `chart_${i}`;
        html += `
            <div class="chart-container">
                <h4 class="chart-title">${chart.title}</h4>
                <p class="chart-desc">${chart.description}</p>
                <canvas id="${id}"></canvas>
            </div>
        `;
    });

    document.getElementById('analysisResults').innerHTML = html;

    analysis.charts.forEach((chart, i) => {
        new Chart(document.getElementById(`chart_${i}`), {
            type: chart.type,
            data: chart.data,
            options: chart.options
        });
    });
}
