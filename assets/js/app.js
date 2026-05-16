// メインのVueアプリケーション
new Vue({
    el: '#app',
    data: {
        currentScreen: 'selection',
        // コイントスのデータ
        coinHeadProbability: 50,
        // サイコロのデータ
        diceProbabilities: [16.67, 16.67, 16.67, 16.67, 16.67, 16.67],
        // サイコロ2人プレイのデータ
        diceP1Probabilities: [16.67, 16.67, 16.67, 16.67, 16.67, 16.67],
        diceP2Probabilities: [16.67, 16.67, 16.67, 16.67, 16.67, 16.67]
    },
    methods: {
        // 画面遷移
        selectGame(game) {
            this.currentScreen = game;
            this.playSound('select');
        },
        goToSelection() {
            this.currentScreen = 'selection';
            this.playSound('back');
        },
        goToGame(game) {
            this.currentScreen = game;
            this.playSound('back');
        },
        goToSettings(game) {
            this.currentScreen = game + 'Settings';
            this.playSound('settings');
        },
        
        // 各ゲームの設定更新
        updateCoinProbability(value) {
            this.coinHeadProbability = value;
            this.playSound('adjust');
        },
        updateDiceProbabilities(values) {
            this.diceProbabilities = values;
            this.playSound('adjust');
        },
        updateDiceP1Probabilities(values) {
            this.diceP1Probabilities = values;
            this.playSound('adjust');
        },
        updateDiceP2Probabilities(values) {
            this.diceP2Probabilities = values;
            this.playSound('adjust');
        },
        
        // 効果音再生
        playSound(soundType) {
            const sounds = {
                select: './assets/sounds/select.mp3',
                back: './assets/sounds/back.mp3',
                settings: './assets/sounds/settings.mp3',
                adjust: './assets/sounds/adjust.mp3',
                coin: './assets/sounds/coin.mp3',
                dice: './assets/sounds/dice.mp3',
                success: './assets/sounds/success.mp3',
                error: './assets/sounds/error.mp3'
            };
            
            // 効果音が存在する場合のみ再生
            if (sounds[soundType]) {
                try {
                    const audio = new Audio(sounds[soundType]);
                    audio.volume = 0.5;
                    audio.play();
                } catch (error) {
                    console.error('効果音の再生に失敗しました:', error);
                }
            }
        }
    }
});
