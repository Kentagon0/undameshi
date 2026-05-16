Vue.component('dice2p-settings', {
    props: {
        diceP1Probabilities: {
            type: Array,
            required: true
        },
        diceP2Probabilities: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            localP1Probabilities: [...this.diceP1Probabilities],
            localP2Probabilities: [...this.diceP2Probabilities],
            fixedValuesP1: [false, false, false, false, false, false], // 各目の固定状態を管理(P1)
            fixedValuesP2: [false, false, false, false, false, false], // 各目の固定状態を管理(P2)
            chartP1: null,
            chartP2: null,
            isAdjusting: false, // 調整中フラグ（無限ループ防止用）
            currentTab: 'p1' // 'p1' または 'p2'
        };
    },
    template: `
        <div>
            <div class=\"back-button\" @click=\"saveAndExit\">←</div>
            
            <h2 class=\"settings-title\">サイコロ2人プレイ設定</h2>
            
            <div class=\"settings-content\">
                <!-- タブ切り替え -->
                <div class=\"tabs\">
                    <div 
                        class=\"tab\" 
                        :class=\"{ active: currentTab === 'p1' }\" 
                        @click=\"changeTab('p1')\"
                    >
                        プレイヤー1の設定
                    </div>
                    <div 
                        class=\"tab\" 
                        :class=\"{ active: currentTab === 'p2' }\" 
                        @click=\"changeTab('p2')\"
                    >
                        プレイヤー2の設定
                    </div>
                </div>
                
                <!-- プレイヤー1の設定 -->
                <div v-if=\"currentTab === 'p1'\" class=\"setting-group\">
                    <p>プレイヤー1のサイコロの確率設定</p>
                    <p class=\"setting-tip\">「固定」をオンにすると、他の確率が変わっても値が変化しません。</p>
                    
                    <div class=\"chart-container\">
                        <canvas id=\"diceChartP1\"></canvas>
                    </div>
                    
                    <div class=\"dice-probability-controls\">
                        <div v-for=\"(prob, index) in localP1Probabilities\" :key=\"index\" class=\"dice-control-row\" style=\"display: flex; align-items: center; margin-bottom: 15px; justify-content: space-between;\">
                            <div style=\"width: 80px;\">
                                <span>{{ index + 1 }}の目:</span>
                            </div>
                            
                            <div style=\"flex-grow: 1; margin: 0 15px;\">
                                <input 
                                    type=\"range\" 
                                    :value=\"prob\" 
                                    @input=\"updateP1ProbabilityFromSlider($event, index)\"
                                    min=\"0\" 
                                    max=\"100\" 
                                    step=\"1\"
                                    class=\"slider\"
                                    :disabled=\"fixedValuesP1[index]\"
                                >
                            </div>
                            
                            <div style=\"display: flex; align-items: center; width: 180px;\">
                                <input 
                                    type=\"number\" 
                                    :value=\"prob.toFixed(1)\" 
                                    @input=\"updateP1ProbabilityFromInput($event, index)\"
                                    @change=\"updateP1ProbabilityFromInput($event, index)\"
                                    min=\"0\" 
                                    max=\"100\" 
                                    step=\"0.1\"
                                    style=\"width: 70px; padding: 5px; border-radius: 5px; margin: 0 10px;\"
                                    :disabled=\"fixedValuesP1[index]\"
                                >
                                <span>%</span>
                                
                                <div 
                                    class=\"lock-button\" 
                                    @click=\"toggleFixedValueP1(index)\" 
                                    :class=\"{ 'fixed': fixedValuesP1[index] }\"
                                    style=\"margin-left: 15px; cursor: pointer; padding: 5px 10px; border-radius: 5px; background-color: rgba(255, 255, 255, 0.2); transition: all 0.3s ease;\"
                                >
                                    <span v-if=\"fixedValuesP1[index]\">🔒 固定</span>
                                    <span v-else>🔓 変動</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class=\"total-probability\" :style=\"totalP1Style\">
                        合計: {{ totalP1Probability.toFixed(1) }}%
                    </div>
                    
                    <div class=\"control-buttons\" style=\"display: flex; justify-content: center; gap: 20px; margin: 20px 0;\">
                        <button 
                            @click=\"randomizeValuesP1\" 
                            style=\"background-color: var(--primary-color);\"
                            class=\"control-button\"
                        >
                            ランダム
                        </button>
                        <button 
                            @click=\"resetValuesP1\" 
                            style=\"background-color: var(--secondary-color);\"
                            class=\"control-button\"
                        >
                            リセット
                        </button>
                        <button 
                            @click=\"unlockAllP1\" 
                            style=\"background-color: var(--accent-color); color: #333;\"
                            class=\"control-button\"
                        >
                            すべて変動に
                        </button>
                    </div>
                </div>
                
                <!-- プレイヤー2の設定 -->
                <div v-if=\"currentTab === 'p2'\" class=\"setting-group\">
                    <p>プレイヤー2のサイコロの確率設定</p>
                    <p class=\"setting-tip\">「固定」をオンにすると、他の確率が変わっても値が変化しません。</p>
                    
                    <div class=\"chart-container\">
                        <canvas id=\"diceChartP2\"></canvas>
                    </div>
                    
                    <div class=\"dice-probability-controls\">
                        <div v-for=\"(prob, index) in localP2Probabilities\" :key=\"index\" class=\"dice-control-row\" style=\"display: flex; align-items: center; margin-bottom: 15px; justify-content: space-between;\">
                            <div style=\"width: 80px;\">
                                <span>{{ index + 1 }}の目:</span>
                            </div>
                            
                            <div style=\"flex-grow: 1; margin: 0 15px;\">
                                <input 
                                    type=\"range\" 
                                    :value=\"prob\" 
                                    @input=\"updateP2ProbabilityFromSlider($event, index)\"
                                    min=\"0\" 
                                    max=\"100\" 
                                    step=\"1\"
                                    class=\"slider\"
                                    :disabled=\"fixedValuesP2[index]\"
                                >
                            </div>
                            
                            <div style=\"display: flex; align-items: center; width: 180px;\">
                                <input 
                                    type=\"number\" 
                                    :value=\"prob.toFixed(1)\" 
                                    @input=\"updateP2ProbabilityFromInput($event, index)\"
                                    @change=\"updateP2ProbabilityFromInput($event, index)\"
                                    min=\"0\" 
                                    max=\"100\" 
                                    step=\"0.1\"
                                    style=\"width: 70px; padding: 5px; border-radius: 5px; margin: 0 10px;\"
                                    :disabled=\"fixedValuesP2[index]\"
                                >
                                <span>%</span>
                                
                                <div 
                                    class=\"lock-button\" 
                                    @click=\"toggleFixedValueP2(index)\" 
                                    :class=\"{ 'fixed': fixedValuesP2[index] }\"
                                    style=\"margin-left: 15px; cursor: pointer; padding: 5px 10px; border-radius: 5px; background-color: rgba(255, 255, 255, 0.2); transition: all 0.3s ease;\"
                                >
                                    <span v-if=\"fixedValuesP2[index]\">🔒 固定</span>
                                    <span v-else>🔓 変動</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class=\"total-probability\" :style=\"totalP2Style\">
                        合計: {{ totalP2Probability.toFixed(1) }}%
                    </div>
                    
                    <div class=\"control-buttons\" style=\"display: flex; justify-content: center; gap: 20px; margin: 20px 0;\">
                        <button 
                            @click=\"randomizeValuesP2\" 
                            style=\"background-color: var(--primary-color);\"
                            class=\"control-button\"
                        >
                            ランダム
                        </button>
                        <button 
                            @click=\"resetValuesP2\" 
                            style=\"background-color: var(--secondary-color);\"
                            class=\"control-button\"
                        >
                            リセット
                        </button>
                        <button 
                            @click=\"unlockAllP2\" 
                            style=\"background-color: var(--accent-color); color: #333;\"
                            class=\"control-button\"
                        >
                            すべて変動に
                        </button>
                    </div>
                </div>
                
                <button class=\"apply-button\" @click=\"saveAndExit\">設定を保存</button>
            </div>
        </div>
    `,
    computed: {
        totalP1Probability() {
            return this.localP1Probabilities.reduce((sum, prob) => sum + prob, 0);
        },
        totalP2Probability() {
            return this.localP2Probabilities.reduce((sum, prob) => sum + prob, 0);
        },
        totalP1Style() {
            return {
                color: Math.abs(this.totalP1Probability - 100) < 0.1 ? 'var(--success-color)' : 'var(--error-color)',
                fontWeight: 'bold',
                fontSize: '1.2rem',
                marginTop: '20px',
                textAlign: 'center'
            };
        },
        totalP2Style() {
            return {
                color: Math.abs(this.totalP2Probability - 100) < 0.1 ? 'var(--success-color)' : 'var(--error-color)',
                fontWeight: 'bold',
                fontSize: '1.2rem',
                marginTop: '20px',
                textAlign: 'center'
            };
        }
    },
    methods: {
        changeTab(tab) {
            this.currentTab = tab;
            this.$parent.playSound('select');
            
            // タブ切り替え後にチャートの更新
            this.$nextTick(() => {
                if (tab === 'p1' && !this.chartP1) {
                    this.initChartP1();
                } else if (tab === 'p2' && !this.chartP2) {
                    this.initChartP2();
                }
            });
        },
        
        initChartP1() {
            const ctx = document.getElementById('diceChartP1').getContext('2d');
            this.chartP1 = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['1', '2', '3', '4', '5', '6'],
                    datasets: [{
                        label: 'プレイヤー1確率 (%)',
                        data: this.localP1Probabilities,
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
        
        initChartP2() {
            const ctx = document.getElementById('diceChartP2').getContext('2d');
            this.chartP2 = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['1', '2', '3', '4', '5', '6'],
                    datasets: [{
                        label: 'プレイヤー2確率 (%)',
                        data: this.localP2Probabilities,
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
        
        updateChartP1() {
            if (this.chartP1) {
                this.chartP1.data.datasets[0].data = [...this.localP1Probabilities];
                this.chartP1.update();
            }
        },
        
        updateChartP2() {
            if (this.chartP2) {
                this.chartP2.data.datasets[0].data = [...this.localP2Probabilities];
                this.chartP2.update();
            }
        },
        
        randomizeValuesP1() {
            // すべての固定を解除
            this.fixedValuesP1 = Array(this.localP1Probabilities.length).fill(false);
            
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
            this.localP1Probabilities = newProbabilities;
            
            // チャートを更新
            this.updateChartP1();
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        
        randomizeValuesP2() {
            // すべての固定を解除
            this.fixedValuesP2 = Array(this.localP2Probabilities.length).fill(false);
            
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
            this.localP2Probabilities = newProbabilities;
            
            // チャートを更新
            this.updateChartP2();
            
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
        
        toggleFixedValueP1(index) {
            // 固定値を反転
            const newFixedValues = [...this.fixedValuesP1];
            newFixedValues[index] = !newFixedValues[index];
            this.fixedValuesP1 = newFixedValues;
            
            // 効果音を再生
            this.$parent.playSound('select');
            
            // 固定を解除した場合、調整する
            if (!newFixedValues[index]) {
                this.distributeRemainingP1();
            }
        },
        
        toggleFixedValueP2(index) {
            // 固定値を反転
            const newFixedValues = [...this.fixedValuesP2];
            newFixedValues[index] = !newFixedValues[index];
            this.fixedValuesP2 = newFixedValues;
            
            // 効果音を再生
            this.$parent.playSound('select');
            
            // 固定を解除した場合、調整する
            if (!newFixedValues[index]) {
                this.distributeRemainingP2();
            }
        },
        
        updateP1ProbabilityFromSlider(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValuesP1[index]) return;
            
            // スライダーから値を取得
            const newValue = parseFloat(event.target.value);
            
            // 値を更新
            const newProbabilities = [...this.localP1Probabilities];
            newProbabilities[index] = newValue;
            this.localP1Probabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilitiesP1(index);
        },
        
        updateP2ProbabilityFromSlider(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValuesP2[index]) return;
            
            // スライダーから値を取得
            const newValue = parseFloat(event.target.value);
            
            // 値を更新
            const newProbabilities = [...this.localP2Probabilities];
            newProbabilities[index] = newValue;
            this.localP2Probabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilitiesP2(index);
        },
        
        updateP1ProbabilityFromInput(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValuesP1[index]) return;
            
            // 入力から値を取得
            let newValue = parseFloat(event.target.value);
            
            // 値が無効な場合は0にする
            if (isNaN(newValue) || newValue < 0) {
                newValue = 0;
            } else if (newValue > 100) {
                newValue = 100;
            }
            
            // 値を更新
            const newProbabilities = [...this.localP1Probabilities];
            newProbabilities[index] = newValue;
            this.localP1Probabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilitiesP1(index);
        },
        
        updateP2ProbabilityFromInput(event, index) {
            // 固定状態ならスキップ
            if (this.fixedValuesP2[index]) return;
            
            // 入力から値を取得
            let newValue = parseFloat(event.target.value);
            
            // 値が無効な場合は0にする
            if (isNaN(newValue) || newValue < 0) {
                newValue = 0;
            } else if (newValue > 100) {
                newValue = 100;
            }
            
            // 値を更新
            const newProbabilities = [...this.localP2Probabilities];
            newProbabilities[index] = newValue;
            this.localP2Probabilities = newProbabilities;
            
            // 確率を調整
            this.adjustProbabilitiesP2(index);
        },
        
        unlockAllP1() {
            // すべての固定をOFFに
            this.fixedValuesP1 = [false, false, false, false, false, false];
            
            // 効果音を再生
            this.$parent.playSound('back');
            
            // 確率を均等に再分配
            this.resetValuesP1();
        },
        
        unlockAllP2() {
            // すべての固定をOFFに
            this.fixedValuesP2 = [false, false, false, false, false, false];
            
            // 効果音を再生
            this.$parent.playSound('back');
            
            // 確率を均等に再分配
            this.resetValuesP2();
        },
        
        resetValuesP1() {
            // すべての確率を均等に設定
            const equalShare = Math.round(100 / this.localP1Probabilities.length * 10) / 10;
            const newProbabilities = Array(this.localP1Probabilities.length).fill(equalShare);
            
            // 丸め誤差を修正（最初の値で調整）
            const total = newProbabilities.reduce((sum, prob) => sum + prob, 0);
            const diff = 100 - total;
            if (Math.abs(diff) > 0.01) {
                newProbabilities[0] += diff;
            }
            
            // 値を更新
            this.localP1Probabilities = newProbabilities;
            
            // すべての固定をOFFに
            this.fixedValuesP1 = Array(this.localP1Probabilities.length).fill(false);
            
            // チャートを更新
            this.updateChartP1();
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        
        resetValuesP2() {
            // すべての確率を均等に設定
            const equalShare = Math.round(100 / this.localP2Probabilities.length * 10) / 10;
            const newProbabilities = Array(this.localP2Probabilities.length).fill(equalShare);
            
            // 丸め誤差を修正（最初の値で調整）
            const total = newProbabilities.reduce((sum, prob) => sum + prob, 0);
            const diff = 100 - total;
            if (Math.abs(diff) > 0.01) {
                newProbabilities[0] += diff;
            }
            
            // 値を更新
            this.localP2Probabilities = newProbabilities;
            
            // すべての固定をOFFに
            this.fixedValuesP2 = Array(this.localP2Probabilities.length).fill(false);
            
            // チャートを更新
            this.updateChartP2();
            
            // 効果音を再生
            this.$parent.playSound('settings');
        },
        
        adjustProbabilitiesP1(changedIndex) {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValuesP1.length; i++) {
                    if (this.fixedValuesP1[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localP1Probabilities[i];
                    } else if (i !== changedIndex) {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 変更された値の調整（固定でない場合のみ）
                if (!this.fixedValuesP1[changedIndex]) {
                    // 変更された値も含めた合計が100%を超える場合は調整
                    const totalWithChanged = fixedSum + this.localP1Probabilities[changedIndex];
                    
                    if (totalWithChanged > 100) {
                        const newProbabilities = [...this.localP1Probabilities];
                        newProbabilities[changedIndex] = Math.max(0, 100 - fixedSum);
                        this.localP1Probabilities = newProbabilities;
                    }
                }
                
                // 残りの確率を分配（変更された値以外の非固定値）
                if (nonFixedIndices.length > 0) {
                    const currentSum = fixedSum + this.localP1Probabilities[changedIndex];
                    const remaining = Math.max(0, 100 - currentSum);
                    const equalShare = remaining / nonFixedIndices.length;
                    
                    const newProbabilities = [...this.localP1Probabilities];
                    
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
                    
                    this.localP1Probabilities = newProbabilities;
                }
                
                // チャートを更新
                this.updateChartP1();             
                // 効果音を再生
                this.$parent.playSound('adjust');
            } finally {
                this.isAdjusting = false;
            }
        },
        
        adjustProbabilitiesP2(changedIndex) {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValuesP2.length; i++) {
                    if (this.fixedValuesP2[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localP2Probabilities[i];
                    } else if (i !== changedIndex) {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 変更された値の調整（固定でない場合のみ）
                if (!this.fixedValuesP2[changedIndex]) {
                    // 変更された値も含めた合計が100%を超える場合は調整
                    const totalWithChanged = fixedSum + this.localP2Probabilities[changedIndex];
                    
                    if (totalWithChanged > 100) {
                        const newProbabilities = [...this.localP2Probabilities];
                        newProbabilities[changedIndex] = Math.max(0, 100 - fixedSum);
                        this.localP2Probabilities = newProbabilities;
                    }
                }
                
                // 残りの確率を分配（変更された値以外の非固定値）
                if (nonFixedIndices.length > 0) {
                    const currentSum = fixedSum + this.localP2Probabilities[changedIndex];
                    const remaining = Math.max(0, 100 - currentSum);
                    const equalShare = remaining / nonFixedIndices.length;
                    
                    const newProbabilities = [...this.localP2Probabilities];
                    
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
                    
                    this.localP2Probabilities = newProbabilities;
                }
                
                // チャートを更新
                this.updateChartP2();
                
                // 効果音を再生
                this.$parent.playSound('adjust');
            } finally {
                this.isAdjusting = false;
            }
        },
        
        distributeRemainingP1() {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValuesP1.length; i++) {
                    if (this.fixedValuesP1[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localP1Probabilities[i];
                    } else {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 残りの確率を計算
                const remaining = Math.max(0, 100 - fixedSum);
                
                if (nonFixedIndices.length > 0) {
                    const equalShare = remaining / nonFixedIndices.length;
                    const newProbabilities = [...this.localP1Probabilities];
                    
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
                    
                    this.localP1Probabilities = newProbabilities;
                    
                    // チャートを更新
                    this.updateChartP1();
                }
            } finally {
                this.isAdjusting = false;
            }
        },
        
        distributeRemainingP2() {
            // 調整中なら処理をスキップ（無限ループ防止）
            if (this.isAdjusting) return;
            this.isAdjusting = true;
            
            try {
                // 固定値と非固定値を分ける
                const fixedIndices = [];
                const nonFixedIndices = [];
                let fixedSum = 0;
                
                for (let i = 0; i < this.fixedValuesP2.length; i++) {
                    if (this.fixedValuesP2[i]) {
                        fixedIndices.push(i);
                        fixedSum += this.localP2Probabilities[i];
                    } else {
                        nonFixedIndices.push(i);
                    }
                }
                
                // 残りの確率を計算
                const remaining = Math.max(0, 100 - fixedSum);
                
                if (nonFixedIndices.length > 0) {
                    const equalShare = remaining / nonFixedIndices.length;
                    const newProbabilities = [...this.localP2Probabilities];
                    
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
                    
                    this.localP2Probabilities = newProbabilities;
                    
                    // チャートを更新
                    this.updateChartP2();
                }
            } finally {
                this.isAdjusting = false;
            }
        },
        
        saveAndExit() {
            // 合計が100%に近い場合のみ保存
            if (Math.abs(this.totalP1Probability - 100) < 0.1 && Math.abs(this.totalP2Probability - 100) < 0.1) {
                this.$emit('update:dice-p1-probabilities', [...this.localP1Probabilities]);
                this.$emit('update:dice-p2-probabilities', [...this.localP2Probabilities]);
                this.$emit('back');
            } else {
                alert('両プレイヤーの確率の合計が100%になるように調整してください。');
            }
        }
    },
    mounted() {
        this.initChartP1();
    },
    watch: {
        diceP1Probabilities: {
            handler(newVal) {
                this.localP1Probabilities = [...newVal];
                this.updateChartP1();
            },
            deep: true
        },
        diceP2Probabilities: {
            handler(newVal) {
                this.localP2Probabilities = [...newVal];
                this.updateChartP2();
            },
            deep: true
        }
    },
    beforeDestroy() {
        if (this.chartP1) {
            this.chartP1.destroy();
        }
        if (this.chartP2) {
            this.chartP2.destroy();
        }
    }
});