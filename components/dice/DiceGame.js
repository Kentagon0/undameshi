Vue.component('dice-game', {
    props: {
        diceProbabilities: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            rolling: false,
            currentShuffle: null,
            shuffleInterval: null,
            result: null,
            resultText: '',
            // サイコロの状態
            diceState: {
                1: { visible: true, shuffling: false },
                2: { visible: false, shuffling: false },
                3: { visible: false, shuffling: false },
                4: { visible: false, shuffling: false },
                5: { visible: false, shuffling: false },
                6: { visible: false, shuffling: false }
            }
        };
    },
    template: `
        <div>
            <div class="back-button" @click="$emit('back')">←</div>
            <div class="settings-icon" @click="$emit('settings')">⚙️</div>
            
            <h2 class="game-title">サイコロ</h2>
            
            <div class="game-content">
                
                <div class="dice-container">
                    <div class="dice">
                        <div 
                            v-for="n in 6" 
                            :key="n" 
                            class="dice-face" 
                            :class="{ 'dice-result': diceState[n].isResult }"
                            :style="{ display: diceState[n].visible ? 'flex' : 'none' }"
                        >
                            <img :src="'./assets/images/dice/' + n + '.svg'" :alt="n + 'の目'" />
                        </div>
                    </div>
                </div>
                
                <div class="game-result">
                    <h3 v-if="resultText">{{ resultText }}</h3>
                </div>
                
                <button @click="rollDice" :disabled="rolling">サイコロを振る</button>
            </div>
        </div>
    `,
    methods: {
        rollDice() {
            if (this.rolling) return;
            
            this.rolling = true;
            this.resultText = '';
            this.result = null;
            
            // 現在表示している目を非表示
            for (let i = 1; i <= 6; i++) {
                this.diceState[i].visible = false;
                this.diceState[i].isResult = false;
            }
            
            // 効果音を再生
            this.$parent.playSound('dice');
            
            // シャッフルアニメーション開始
            this.startShuffling();
            
            // 確率に基づいて結果を決定
            setTimeout(() => {
                const random = Math.random() * 100;
                let cumulativeProbability = 0;
                
                for (let i = 0; i < this.diceProbabilities.length; i++) {
                    cumulativeProbability += this.diceProbabilities[i];
                    if (random < cumulativeProbability) {
                        this.result = i + 1;
                        break;
                    }
                }
                
                // シャッフル停止して結果表示
                this.stopShuffling();
                
                // 結果の表示
                this.showResult();
                
                // 結果のテキスト表示
                this.resultText = `${this.result}の目が出ました！`;
                
                // 結果に基づいて効果音を再生
                this.$parent.playSound('success');
                
                // アニメーション終了後にフラグをリセット
                setTimeout(() => {
                    this.rolling = false;
                }, 300);
            }, 1000); // シャッフル時間を1秒に短縮
        },
        
        startShuffling() {
            // ランダムな数字表示のシミュレーション
            let lastNum = null;
            
            this.shuffleInterval = setInterval(() => {
                // 現在シャッフル中の目を停止
                if (this.currentShuffle !== null) {
                    this.diceState[this.currentShuffle].visible = false;
                }
                
                // 次の数字をランダム選択（前の数字と違うものを選ぶ）
                let nextNum;
                do {
                    nextNum = Math.floor(Math.random() * 6) + 1;
                } while (nextNum === lastNum);
                
                lastNum = nextNum;
                this.currentShuffle = nextNum;
                
                // 新しい数字を表示
                this.diceState[nextNum].visible = true;
                
            }, 70); // 70ミリ秒ごとに切り替え（少し高速化）
        },
        
        stopShuffling() {
            // シャッフルを停止
            clearInterval(this.shuffleInterval);
            
            // すべての数字を非表示
            for (let i = 1; i <= 6; i++) {
                this.diceState[i].visible = false;
            }
            
            this.currentShuffle = null;
        },
        
        showResult() {
            // 結果の目を表示して結果フラグを設定
            if (this.result) {
                this.diceState[this.result].visible = true;
                this.diceState[this.result].isResult = true;
                
                // DOM要素を直接操作して結果にアニメーションを適用
                this.$nextTick(() => {
                    const diceElement = document.querySelector('.dice-face[style*="display: flex"]');
                    if (diceElement) {
                        diceElement.style.animation = 'dicePop 0.4s ease-out';
                    }
                });
            }
        }
    },
    beforeDestroy() {
        // コンポーネント破棄時にインターバルをクリア
        this.stopShuffling();
    }
});
