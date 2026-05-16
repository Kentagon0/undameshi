Vue.component('dice-settings', {
    props: {
        diceProbabilities: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            localProbabilities: [...this.diceProbabilities],
            fixedValues: [false, false, false, false, false, false], // 各目の固定状態を管理
            chart: null,
            isAdjusting: false // 調整中フラグ（無限ループ防止用）
        };
    },
    template: `
        <div>
            <div class="back-button" @click="saveAndExit">←</div>
            
            <h2 class="settings-title">サイコロ設定</h2>
            
            <div class="settings-content">
                <div class="setting-group">
                    <p>各目が出る確率を設定してください。合計が100%になるように自動調整されます。</p>
                    <p class="setting-tip">「固定」をオンにすると、他の確率が変わっても値が変化しません。</p>
                    
                    <div class="chart-container">
                        <canvas id="diceChart"></canvas>
                    </div>
                    
                    <div class="dice-probability-controls">
                        <div v-for="(prob, index) in localProbabilities" :key="index" class="dice-control-row" style="display: flex; align-items: center; margin-bottom: 15px; justify-content: space-between;">
                            <div style="width: 80px;">
                                <span>{{ index + 1 }}の目:</span>
                            </div>
                            
                            <div style="flex-grow: 1; margin: 0 15px;">
                                <input 
                                    type="range" 
                                    :value="prob" 
                                    @input="updateProbabilityFromSlider($event, index)"
                                    min="0" 
                                    max="100" 
                                    step="1"
                                    class="slider"
                                    :disabled="fixedValues[index]"
                                >
                            </div>
                            
                            <div style="display: flex; align-items: center; width: 180px;">
                                <input 
                                    type="number" 
                                    :value="prob.toFixed(1)" 
                                    @input="updateProbabilityFromInput($event, index)"
                                    @change="updateProbabilityFromInput($event, index)"
                                    min="0" 
                                    max="100" 
                                    step="0.1"
                                    style="width: 70px; padding: 5px; border-radius: 5px; margin: 0 10px;"
                                    :disabled="fixedValues[index]"
                                >
                                <span>%</span>
                                
                                <div 
                                    class="lock-button" 
                                    @click="toggleFixedValue(index)" 
                                    :class="{ 'fixed': fixedValues[index] }"
                                    style="
                                        margin-left: 15px; 
                                        cursor: pointer; 
                                        padding: 5px 10px; 
                                        border-radius: 5px; 
                                        background-color: rgba(255, 255, 255, 0.2);
                                        transition: all 0.3s ease;
                                    "
                                >
                                    <span v-if="fixedValues[index]">🔒 固定</span>
                                    <span v-else>🔓 変動</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="control-buttons" style="display: flex; justify-content: center; gap: 20px; margin: 20px 0;">
                        <button 
                            @click="randomizeValues" 
                            style="background-color: var(--primary-color);"
                            class="control-button"
                        >
                            ランダム
                        </button>
                        <button 
                            @click="resetValues" 
                            style="background-color: var(--secondary-color);"
                            class="control-button"
                        >
                            リセット
                        </button>
                        <button 
                            @click="unlockAll" 
                            style="background-color: var(--accent-color); color: #333;"
                            class="control-button"
                        >
                            すべて変動に
                        </button>
                    </div>
                </div>
                
                <button class="apply-button" @click="saveAndExit">設定を保存</button>
            </div>
        </div>
    `,
    computed: {
        totalProbability() {
            return this.localProbabilities.reduce((sum, prob) => sum + prob, 0);
        },
        totalStyle() {
            return {
                color: Math.abs(this.totalProbability - 100) < 0.1 ? 'var(--success-color)' : 'var(--error-color)',
                fontWeight: 'bold',
                fontSize: '1.2rem',
                marginTop: '20px',
                textAlign: 'center'
            };
        }
    },
    methods: {
        initChart() {
            const ctx = document.getElementById('diceChart').getContext('2d');
            this.chart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['1', '2', '3', '4', '5', '6'],
                    datasets: [{
                        label: '確率 (%)',
                        data: this.localProbabilities,
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)',
                            'rgba(75, 192, 192, 0.7)',
                            'rgba(153, 102, 255, 0.7)',
                            'rgba(255, 159, 64, 0.7)'
                        ],
                        borderColor: [
                            'rgba(255, 99, 132, 1)',
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 206, 86, 1)',
                            'rgba(75, 192, 192, 1)',
                            'rgba(153, 102, 255, 1)',
                            'rgba(255, 159, 64, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: '確率 (%)'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'サイコロの目'
                            }
                        }
                    },
                    plugins: {
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `確率: ${context.raw.toFixed(1)}%`;
                                }
                            }
                        }
                    }
                }
            });
        },
        updateChart() {
            if (this.chart) {
                this.chart.data.datasets[0].data = [...this.localProbabilities];
                this.chart.update();
            }
        },
        randomizeValues() {
            // すべての固定を解除
            this.fixedValues = Array(this.localProbabilities.length).fill(false);
            
            // ランダムな確率を生成
            const newProbabilities = [];
            let remainingTotal = 100;
            
            // 最初の5つの目にランダムな値を設定
            for (let i = 0; i < 5; i++) {
                // 残りの確率を値として、最小0.1%、最大は残りの90%まで
                const maxValue = Math.min(remainingTotal * 0.9, remainingTotal - 0.1);
                // 最少で0.1%は必ず確保
                const minValue = Math.max(0.1, remainingTotal * 0.01);
                let randomValue = Math.random() * (maxValue - minValue) + minValue;
                randomValue = Math.round(randomValue * 10) / 10; // 小数点1桁で四捨五入
                
                newProbabilities.push(randomValue);
                remainingTotal -= randomValue;
            }
            
            // 最後の目に残りの値を設定
            newProbabilities.push(Math.round(remainingTotal * 10) / 10);
            
            // 生成した確率をシャッフル（各目にランダムに割り当てる）
            this.shuffleArray(newProbabilities);
            
            // 生成した確率を設定
            this.localProbabilities = newProbabilities;
            
            // チャートを更新
            this.updateChart();
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        
        shuffleArray(array) {
            // Fisher-Yatesシャッフルアルゴリズム
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        },
        toggleFixedValue(index) {
            // 固定値を反転
            const newFixedValues = [...this.fixedValues];
            newFixedValues[index] = !newFixedValues[index];
            this.fixedValues = newFixedValues;
            
            // 効果音を再生
            this.$parent.playSound('select');
            
            // 固定を解除した場合、調整する
            if (!newFixedValues[index]) {
                this.distributeRemaining();
            }
        },
        updateProbabilityFromSlider(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValues[index]) return;
            
            // スライダーから値を取得
            const newValue = parseFloat(event.target.value);
            
            // 値を更新
            const newProbabilities = [...this.localProbabilities];
            newProbabilities[index] = newValue;
            this.localProbabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilities(index);
        },
        updateProbabilityFromInput(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValues[index]) return;
            
            // 入力から値を取得
            let newValue = parseFloat(event.target.value);
            
            // 値が無効な場合は0にする
            if (isNaN(newValue) || newValue < 0) {
                newValue = 0;
            } else if (newValue > 100) {
                newValue = 100;
            }
            
            // 値を更新
            const newProbabilities = [...this.localProbabilities];
            newProbabilities[index] = newValue;
            this.localProbabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilities(index);
        },
        unlockAll() {
            // すべての固定をOFFに
            this.fixedValues = [false, false, false, false, false, false];
            
            // 効果音を再生
            this.$parent.playSound('back');
            
            // 確率を均等に再分配
            this.resetValues();
        },
        resetValues() {
            // すべての確率を均等に設定
            const equalShare = Math.round(100 / this.localProbabilities.length * 10) / 10;
            const newProbabilities = Array(this.localProbabilities.length).fill(equalShare);
            
            // 丸め誤差を修正（最初の値で調整）
            const total = newProbabilities.reduce((sum, prob) => sum + prob, 0);
            const diff = 100 - total;
            if (Math.abs(diff) > 0.01) {
                newProbabilities[0] += diff;
            }
            
            // 値を更新
            this.localProbabilities = newProbabilities;
            
            // すべての固定をOFFに
            this.fixedValues = Array(this.localProbabilities.length).fill(false);
            
            // チャートを更新
            this.updateChart();
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        adjustProbabilities(changedIndex) {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValues.length; i++) {
                    if (this.fixedValues[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localProbabilities[i];
                    } else if (i !== changedIndex) {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 変更された値の調整（固定でない場合のみ）
                if (!this.fixedValues[changedIndex]) {
                    // 変更された値も含めた合計が100%を超える場合は調整
                    const totalWithChanged = fixedSum + this.localProbabilities[changedIndex];
                    
                    if (totalWithChanged > 100) {
                        const newProbabilities = [...this.localProbabilities];
                        newProbabilities[changedIndex] = Math.max(0, 100 - fixedSum);
                        this.localProbabilities = newProbabilities;
                    }
                }
                
                // 残りの確率を分配（変更された値以外の非固定値）
                if (nonFixedIndices.length > 0) {
                    const currentSum = fixedSum + this.localProbabilities[changedIndex];
                    const remaining = Math.max(0, 100 - currentSum);
                    const equalShare = remaining / nonFixedIndices.length;
                    
                    const newProbabilities = [...this.localProbabilities];
                    
                    // 各非固定値に分配（変更された値以外）
                    for (const index of nonFixedIndices) {
                        newProbabilities[index] = Math.round(equalShare * 10) / 10;
                    }
                    
                    // 丸め誤差を調整
                    const newTotal = newProbabilities.reduce((sum, prob) => sum + prob, 0);
                    const diff = 100 - newTotal;
                    
                    if (Math.abs(diff) > 0.01 && nonFixedIndices.length > 0) {
                        const lastNonFixedIndex = nonFixedIndices[nonFixedIndices.length - 1];
                        newProbabilities[lastNonFixedIndex] += diff;
                        newProbabilities[lastNonFixedIndex] = Math.max(0, Math.round(newProbabilities[lastNonFixedIndex] * 10) / 10);
                    }
                    
                    this.localProbabilities = newProbabilities;
                }
                
                // チャートを更新
                this.updateChart();
                
                // 効果音を再生
                this.$parent.playSound('adjust');
            } finally {
                this.isAdjusting = false;
            }
        },
        distributeRemaining() {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValues.length; i++) {
                    if (this.fixedValues[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localProbabilities[i];
                    } else {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 残りの確率を計算
                const remaining = Math.max(0, 100 - fixedSum);
                
                if (nonFixedIndices.length > 0) {
                    const equalShare = remaining / nonFixedIndices.length;
                    const newProbabilities = [...this.localProbabilities];
                    
                    // 各非固定値に分配
                    for (const index of nonFixedIndices) {
                        newProbabilities[index] = Math.round(equalShare * 10) / 10;
                    }
                    
                    // 丸め誤差を調整
                    const newTotal = newProbabilities.reduce((sum, prob) => sum + prob, 0);
                    const diff = 100 - newTotal;
                    
                    if (Math.abs(diff) > 0.01 && nonFixedIndices.length > 0) {
                        const lastNonFixedIndex = nonFixedIndices[nonFixedIndices.length - 1];
                        newProbabilities[lastNonFixedIndex] += diff;
                        newProbabilities[lastNonFixedIndex] = Math.max(0, Math.round(newProbabilities[lastNonFixedIndex] * 10) / 10);
                    }
                    
                    this.localProbabilities = newProbabilities;
                    
                    // チャートを更新
                    this.updateChart();
                }
            } finally {
                this.isAdjusting = false;
            }
        },
        saveAndExit() {
            // 合計が100%に近い場合のみ保存
            if (Math.abs(this.totalProbability - 100) < 0.1) {
                this.$emit('update:dice-probabilities', [...this.localProbabilities]);
                this.$emit('back');
            } else {
                alert('確率の合計が100%になるように調整してください。');
            }
        }
    },
    mounted() {
        this.initChart();
    },
    watch: {
        diceProbabilities: {
            handler(newVal) {
                this.localProbabilities = [...newVal];
                this.updateChart();
            },
            deep: true
        }
    },
    beforeDestroy() {
        if (this.chart) {
            this.chart.destroy();
        }
    }
});
