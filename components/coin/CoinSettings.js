Vue.component('coin-settings', {
    props: {
        headProbability: {
            type: Number,
            required: true
        }
    },
    data() {
        return {
            localHeadProbability: this.headProbability
        };
    },
    template: `
        <div>
            <div class="back-button" @click="saveAndExit">←</div>
            
            <h2 class="settings-title">コイントス設定</h2>
            
            <div class="settings-content">
                <div class="setting-group">
                    <label class="setting-label">表が出る確率</label>
                    <div class="slider-container">
                        <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            step="1" 
                            class="slider" 
                            v-model="localHeadProbability"
                            @input="updateProbability"
                        >
                    </div>
                    <div class="probability-display">
                        <span>表: {{ localHeadProbability }}%</span>
                        <span>裏: {{ 100 - localHeadProbability }}%</span>
                    </div>
                </div>
                
                <div class="coin-preview">
                    <p>このコインの偏り具合</p>
                    <div class="preview-container" style="display: flex; height: 40px; border-radius: 20px; overflow: hidden; margin: 20px 0;">
                        <div class="preview-heads" :style="{ width: localHeadProbability + '%', backgroundColor: '#ffd700', display: 'flex', alignItems: 'center', justifyContent: 'center' }">表</div>
                        <div class="preview-tails" :style="{ width: (100 - localHeadProbability) + '%', backgroundColor: '#c0c0c0', display: 'flex', alignItems: 'center', justifyContent: 'center' }">裏</div>
                    </div>
                </div>
                
                <div class="control-buttons" style="display: flex; justify-content: center; gap: 20px; margin: 20px 0;">
                    <button 
                        @click="randomizeProbability" 
                        style="background-color: var(--primary-color);"
                        class="control-button"
                    >
                        ランダム
                    </button>
                    <button 
                        @click="resetProbability" 
                        style="background-color: var(--secondary-color);"
                        class="control-button"
                    >
                        リセット
                    </button>
                </div>
                
                <button class="apply-button" @click="saveAndExit">設定を保存</button>
            </div>
        </div>
    `,
    methods: {
        updateProbability() {
            // スライダーの値が変わるたびに効果音を鳴らすと煩わしいので、
            // 確率が大きく変化した時だけ効果音を鳴らす
            const change = Math.abs(this.localHeadProbability - this.headProbability);
            if (change > 10) {
                this.$parent.playSound('adjust');
            }
        },
        randomizeProbability() {
            // 1が99までのランダムな整数を生成（どちらも最低1%の確率を確保）
            this.localHeadProbability = Math.floor(Math.random() * 99) + 1;
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        resetProbability() {
            // 50%（公平な確率）にリセット
            this.localHeadProbability = 50;
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        saveAndExit() {
            this.$emit('update:head-probability', Number(this.localHeadProbability));
            this.$emit('back');
        }
    },
    watch: {
        headProbability(newVal) {
            this.localHeadProbability = newVal;
        }
    }
});
