window.onload = () => {
    let clock = document.getElementById('clock');
    let popups = document.getElementById('bdayPops');
    let giftButton = document.getElementById('openGift');
    let started = false;
    let testDate = document.getElementById('testDate');
    let testStart = new Date().getTime();

    function birthday() {
        // 3 windows
        if (popups && started === false) {
            started = true;
            document.getElementById('popup0').classList.add('show');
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
        let day = now.toLocaleString('en-GB', {
            timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit'
        });

        if (day === '10/12') birthday();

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
        });
        giftButton.addEventListener('click', () => {
            popups.classList.add('closed');
            document.getElementById('jokeWin').classList.add('show');
        });
    }

    let openLetter = document.getElementById('openLetter');
    if (openLetter) {
        // one click opens the letter
        openLetter.addEventListener('click', () => {
            document.getElementById('envelope').classList.add('closed');
            document.getElementById('letter').classList.add('show');
        });
    }
// cake wishing mechanisms here, hiding showing buttons
    let wishBtn = document.getElementById('wishBtn');
    if (wishBtn) {
        wishBtn.addEventListener('click', () => {
            document.getElementById('cakePic').src = '/images/cake-out.png';
            wishBtn.classList.add('closed');
            document.getElementById('nextBtn').classList.add('show');
        });
        document.getElementById('nextBtn').addEventListener('click', () => {

            document.getElementById('wish').classList.add('closed');
            document.getElementById('ending').classList.add('show');
        });
    }

    tick();
    setInterval(tick, 1000);
};
