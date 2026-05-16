Vue.component('coin-game', {
    props: {
        headProbability: {
            type: Number,
            required: true
        }
    },
    data() {
        return {
            flipping: false,
            result: null,
            resultText: ''
        };
    },
    template: `
        <div>
            <div class="back-button" @click="$emit('back')">←</div>
            <div class="settings-icon" @click="$emit('settings')">⚙️</div>
            
            <h2 class="game-title">コイントス</h2>
            
            <div class="game-content">
                
                <div class="coin-container">
                    <div class="coin" :class="{ 'coin-flipping': flipping, 'heads-result': result === 'heads', 'tails-result': result === 'tails' }">
                        <div class="coin-face heads">
                            <img src="./assets/images/coin/heads.png" alt="表" />
                        </div>
                        <div class="coin-face tails">
                            <img src="./assets/images/coin/tails.png" alt="裏" style="filter: grayscale(80%);" />
                        </div>
                    </div>
                </div>
                
                <div class="game-result">
                    <h3 v-if="resultText">{{ resultText }}</h3>
                </div>
                
                <button @click="flipCoin" :disabled="flipping">コイントス</button>
            </div>
        </div>
    `,
    methods: {
        flipCoin() {
            if (this.flipping) return;
            
            this.flipping = true;
            this.resultText = '';
            
            // 効果音を再生
            this.$parent.playSound('coin');
            
            // コインのアニメーション時間に合わせて結果を表示
            setTimeout(() => {
                // 確率に基づいて結果を決定
                const random = Math.random() * 100;
                this.result = random < this.headProbability ? 'heads' : 'tails';
                this.resultText = this.result === 'heads' ? 'オモテ' : 'ウラ';
                
                // 結果に基づいて効果音を再生
                this.$parent.playSound('success');
                
                // アニメーション終了後にフラグをリセット
                setTimeout(() => {
                    this.flipping = false;
                }, 500);
            }, 1500); // コインのアニメーション時間に合わせる
        }
    }
});
