window.onload = () => {
    let clock = document.getElementById('clock');
    let popups = document.getElementById('bdayPops');
    let giftButton = document.getElementById('openGift');
    let started = false;
    let testDate = document.getElementById('testDate');
    let testStart = new Date().getTime();

    // add one letter at a time, then stop this timer when the title is finished
    function type(id) {
        let title = document.getElementById(id);
        let text = title.textContent;
        let i = 0;
        title.textContent = '';
        let timer = setInterval(() => {
            title.textContent += text[i];
            i++;
            if (i === text.length) {
                clearInterval(timer);
                // let this line finish before the letter appears
                if (id === 'letterIntro') {
                    document.getElementById('letter').classList.add('show');
                }
            }
        }, 60);
    }

    function birthday() {
        // 3 windows
        if (popups && started === false) {
            started = true;
            document.getElementById('popup0').classList.add('show');
            type('ageTitle');
        }
    }

    function tick() {
        let now = new Date();
        // start this clock at december 10 so i can try the popups
        if (testDate) {
            let elapsed = now.getTime() - testStart;
            now = new Date(new Date('2026-12-10T00:00:00+08:00').getTime() + elapsed);
        }
        // show the date and time in beijing
        clock.textContent = now.toLocaleString('en-GB', {
            timeZone: 'Asia/Shanghai',
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
        }) + ' Beijing';
        // keep the gift available after midnight on his birthday too
        if (now >= new Date('2026-12-10T00:00:00+08:00')) birthday();

    }

    if (giftButton) {

        let updates = document.querySelectorAll('.update');
        for (let button of updates) {
            button.addEventListener('click', () => {
                document.getElementById('popup0').classList.add('closed');
                document.getElementById('popup1').classList.add('show');
            });
        }
        document.getElementById('fine').addEventListener('click', () => {
            document.getElementById('popup1').classList.add('closed');
            document.getElementById('popup2').classList.add('show');
            type('bdayTitle');
        });
        giftButton.addEventListener('click', () => {
            popups.classList.add('closed');
            document.getElementById('jokeWin').classList.add('show');
        });
    }

    // one click blows out the candle and shows the birthday drawing below it
    let wishBtn = document.getElementById('wishBtn');
    if (wishBtn) {
        type('wishTitle');
        wishBtn.addEventListener('click', () => {
            document.getElementById('cakePic').src = '/images/cake-out.gif';
            wishBtn.classList.add('closed');
            document.getElementById('wishTitle').classList.add('closed');
            document.getElementById('ending').classList.add('show');
            type('endTitle');
        });
    }

    if (document.getElementById('letterIntro')) type('letterIntro');

    tick();
    setInterval(tick, 1000);
};
