Vue.component('king-game', {
    props: {
        playerCount: {
            type: Number,
            required: true
        },
        hitDifficulty: {
            type: Number,
            required: true
        }
    },
    data() {
        return {
            sticks: [],
            selectedSticks: [],
            kingIndex: null,
            gameComplete: false,
            showResult: false
        };
    },
    template: `
        <div>
            <div class="back-button" @click="$emit('back')">←</div>
            <div class="settings-icon" @click="$emit('settings')">⚙️</div>
            
            <h2 class="game-title">王様ゲーム</h2>
            
            <div class="game-content">
                <div class="probability-info">
                    <p>現在の設定: {{ playerCount }}人プレイ / 当たり難易度: {{ hitDifficulty }}%</p>
                </div>
                
                <div class="sticks-container">
                    <div 
                        v-for="(stick, index) in sticks" 
                        :key="index"
                        class="stick"
                        :class="{ 
                            'selected': stick.selected,
                            'king': showResult && stick.isKing
                        }"
                        @click="selectStick(index)"
                    >
                        <div class="king-marker">👑</div>
                        <div class="stick-number" v-if="stick.selected || showResult">
                            {{ stick.number }}
                        </div>
                    </div>
                </div>
                
                <div class="game-result" v-if="showResult">
                    <h3>王様は {{ kingIndex + 1 }}番の人です！</h3>
                </div>
                
                <div v-if="!gameComplete">
                    <p>各プレイヤーが棒を選んでください ({{ selectedSticks.length }}/{{ playerCount }})</p>
                </div>
                
                <div v-if="gameComplete && !showResult">
                    <button @click="revealResult">結果を発表する</button>
                </div>
                
                <div v-if="showResult">
                    <button @click="resetGame">もう一度遊ぶ</button>
                </div>
            </div>
        </div>
    `,
    methods: {
        initGame() {
            // 棒のデータを初期化
            this.sticks = Array(this.playerCount).fill().map(() => ({
                selected: false,
                number: null,
                isKing: false
            }));
            
            this.selectedSticks = [];
            this.gameComplete = false;
            this.showResult = false;
            this.kingIndex = null;
            
            // 王様の棒を決定（まだプレイヤーには見せない）
            this.determineKing();
        },
        determineKing() {
            // hitDifficultyを考慮して王様を決める
            // 難易度が高いほど、当たりにくくなる
            
            // 各棒が王様になる確率を計算
            const probabilities = this.calculateProbabilities();
            
            // 確率に基づいて王様を決定
            const random = Math.random() * 100;
            let cumulativeProbability = 0;
            
            for (let i = 0; i < probabilities.length; i++) {
                cumulativeProbability += probabilities[i];
                if (random < cumulativeProbability) {
                    this.kingIndex = i;
                    break;
                }
            }
            
            // 万が一決まらなかった場合のフォールバック
            if (this.kingIndex === null) {
                this.kingIndex = Math.floor(Math.random() * this.playerCount);
            }
        },
        calculateProbabilities() {
            // 難易度に基づいて各棒の確率を計算
            // 難易度が高いほど、確率の偏りが大きくなる
            
            // 基本確率（均等）
            const baseProbability = 100 / this.playerCount;
            
            // 難易度に応じた確率の偏り係数（0～1）
            // 0: 均等、1: 最大の偏り
            const biasCoefficient = this.hitDifficulty / 100;
            
            // 各棒の確率を計算
            let probabilities = Array(this.playerCount).fill(baseProbability);
            
            if (biasCoefficient > 0) {
                // 偏りを与える
                // 最も確率が高い棒と最も低い棒の差を計算
                const maxDiff = baseProbability * 2 * biasCoefficient;
                
                // 各棒の確率を調整
                for (let i = 0; i < this.playerCount; i++) {
                    // 各棒の偏り係数 (-1～1)
                    const stickBias = (i / (this.playerCount - 1)) * 2 - 1;
                    
                    // 確率を調整
                    probabilities[i] += stickBias * maxDiff / 2;
                }
                
                // 確率の合計が100%になるように調整
                const total = probabilities.reduce((sum, prob) => sum + prob, 0);
                probabilities = probabilities.map(prob => prob * 100 / total);
            }
            
            return probabilities;
        },
        selectStick(index) {
            if (this.gameComplete || this.sticks[index].selected) return;
            
            // 効果音を再生
            this.$parent.playSound('select');
            
            // 棒を選択済みとしてマーク
            this.sticks[index].selected = true;
            
            // プレイヤー番号を割り当て
            this.sticks[index].number = this.selectedSticks.length + 1;
            
            // 選択された棒のリストに追加
            this.selectedSticks.push(index);
            
            // 王様かどうかを設定
            if (index === this.kingIndex) {
                this.sticks[index].isKing = true;
            }
            
            // すべてのプレイヤーが選択したらゲーム完了
            if (this.selectedSticks.length === this.playerCount) {
                this.gameComplete = true;
            }
        },
        revealResult() {
            this.showResult = true;
            
            // 効果音を再生
            this.$parent.playSound('king');
            
            // 王様の棒をアニメーション
            setTimeout(() => {
                this.$parent.playSound('success');
            }, 1000);
        },
        resetGame() {
            this.initGame();
        }
    },
    created() {
        this.initGame();
    },
    watch: {
        playerCount() {
            this.initGame();
        },
        hitDifficulty() {
            this.initGame();
        }
    }
});
