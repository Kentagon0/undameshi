Vue.component('king-settings', {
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
            localPlayerCount: this.playerCount,
            localHitDifficulty: this.hitDifficulty
        };
    },
    template: `
        <div>
            <div class="back-button" @click="saveAndExit">←</div>
            
            <h2 class="settings-title">王様ゲーム設定</h2>
            
            <div class="settings-content">
                <div class="setting-group">
                    <label class="setting-label">プレイヤー人数</label>
                    <div class="slider-container">
                        <input 
                            type="range" 
                            min="2" 
                            max="10" 
                            step="1" 
                            class="slider" 
                            v-model.number="localPlayerCount"
                            @input="updatePlayerCount"
                        >
                    </div>
                    <div class="value-display" style="text-align: center; margin-top: 10px;">
                        {{ localPlayerCount }}人
                    </div>
                </div>
                
                <div class="setting-group">
                    <label class="setting-label">当たり難易度</label>
                    <p class="setting-description">
                        この値が高いほど「王様」の棒が偏って出現します。<br>
                        0%: すべての棒が均等な確率で王様になります。<br>
                        100%: 特定の棒が王様になりやすくなります。
                    </p>
                    <div class="slider-container">
                        <input 
                            type="range" 
                            min="0" 
                            max="100" 
                            step="1" 
                            class="slider" 
                            v-model.number="localHitDifficulty"
                            @input="updateHitDifficulty"
                        >
                    </div>
                    <div class="value-display" style="text-align: center; margin-top: 10px;">
                        {{ localHitDifficulty }}%
                    </div>
                </div>
                
                <div class="king-preview" style="margin-top: 30px; text-align: center;">
                    <h3>確率イメージ</h3>
                    <div class="preview-sticks" style="display: flex; justify-content: center; margin-top: 20px; gap: 10px;">
                        <div 
                            v-for="i in localPlayerCount" 
                            :key="i"
                            class="preview-stick"
                            :style="{
                                height: '120px',
                                width: '20px',
                                backgroundColor: getStickColor(i - 1),
                                borderRadius: '5px',
                                position: 'relative'
                            }"
                        >
                            <div 
                                class="probability-indicator" 
                                :style="{
                                    position: 'absolute',
                                    bottom: '0',
                                    left: '0',
                                    width: '100%',
                                    height: getStickProbabilityHeight(i - 1),
                                    backgroundColor: 'rgba(255, 209, 102, 0.7)',
                                    borderRadius: '0 0 5px 5px'
                                }"
                            ></div>
                            <div style="position: absolute; bottom: -25px; left: 0; right: 0; text-align: center;">
                                {{ i }}
                            </div>
                        </div>
                    </div>
                    <p style="margin-top: 40px; font-size: 0.9rem;">
                        ※ 黄色の部分が王様になる確率の大きさを表しています
                    </p>
                </div>
                
                <button class="apply-button" @click="saveAndExit">設定を保存</button>
            </div>
        </div>
    `,
    methods: {
        updatePlayerCount() {
            this.$parent.playSound('adjust');
        },
        updateHitDifficulty() {
            this.$parent.playSound('adjust');
        },
        saveAndExit() {
            this.$emit('update:player-count', this.localPlayerCount);
            this.$emit('update:hit-difficulty', this.localHitDifficulty);
            this.$emit('back');
        },
        getStickColor(index) {
            // 棒の色を計算
            const colors = [
                '#8b4513',
                '#a0522d',
                '#cd853f',
                '#d2691e',
                '#b8860b'
            ];
            return colors[index % colors.length];
        },
        getStickProbabilityHeight(index) {
            // 難易度に基づいて確率の高さを計算
            if (this.localHitDifficulty === 0) {
                // 均等な確率
                return '20%';
            }
            
            // 難易度係数（0～1）
            const difficultyFactor = this.localHitDifficulty / 100;
            
            // 棒のインデックスに基づいて確率の偏りを計算
            // 棒のインデックスを0～1の範囲に正規化
            const normalizedIndex = index / (this.localPlayerCount - 1);
            
            // 確率の偏り (-1～1)
            const bias = (normalizedIndex * 2 - 1) * difficultyFactor;
            
            // 基本確率（均等な場合）
            const baseProb = 100 / this.localPlayerCount;
            
            // 偏りを加えた確率
            let adjustedProb = baseProb + bias * baseProb;
            
            // 最低確率を保証
            adjustedProb = Math.max(adjustedProb, baseProb * 0.1);
            
            // 確率を高さに変換（最大80%、最小5%）
            return (5 + (adjustedProb / baseProb) * 15) + '%';
        }
    },
    watch: {
        playerCount(newVal) {
            this.localPlayerCount = newVal;
        },
        hitDifficulty(newVal) {
            this.localHitDifficulty = newVal;
        }
    }
});
