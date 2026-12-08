const express = require('express');
const nunjucks = require('nunjucks');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
nunjucks.configure('views', { autoescape: true, express: app, noCache: true });
app.set('view engine', 'njk');

let photos = [
    { label: 'Certificate', memo: ["Most people come back from the rainforest with photos. You came back with a certificate for donating blood to a tiger leech. I remember you letting one climb onto your hand, and we joked that you were so thin it couldn't find enough meat.", "Eventually it got its meal, and you got this very unusual achievement. You've always been willing to try things that scare other people.", "I admire that about you, even when I'm standing nearby wondering why you would voluntarily feed a leech. 😭"], image: '/images/memories/photo-1.jpg', correct: true },
    { label: 'Meme 1', correct: false },
    { label: 'Siblings', memo: ["I remember us swapping clothes and thinking Mom would never figure out who was who. A completely foolproof plan, obviously. You wore my clothes and I wore yours, and we stood there looking very pleased with ourselves.", "When we were little, I had so many ideas about what we should do together, and you went along with a lot of them. I don't think I said thank you for that. So thank you for being my accomplice, even when the plan involved a skirt. 😭"], image: '/images/memories/photo-2.png', correct: true },
    { label: 'Baymax', memo: ["When Big Hero 6 came out, Mom sewed us two Baymaxes. Yours was bigger. Mine was smaller. I remember being very jealous about this, and honestly, I still think I had a case.", "But mine is still with me, and I bring it everywhere. It reminds me of home and of being cared for.", "Looking back, I think you were a bit like the bigger Baymax too. You had your own things going on, but you still made room for your little sister. I probably didn't notice all the ways you looked after me then. I notice more of them now. Still, why did yours have to be bigger? 🤍"], image: '/images/memories/photo-3.jpg', correct: true },
    { label: 'Meme 2', correct: false },
    { label: 'Canyon', memo: ["I think this was our first road trip in the US. Back then, Mom and Dad planned everything and we just came along.", "This year I got to plan our three weeks together, and somehow we ended up back here.", "I learned things about you on that trip that I hadn't known before. I saw how deeply you feel things, and how sensitive you are underneath the version of you I thought I knew so well. Thank you for letting me see that side of you. I'm really glad we got to travel together again. 🫶"], image: '/images/memories/photo-4.jpg', correct: true },
    { label: 'Project', memo: ["I don't remember exactly how old we were at the makerspace, but you were already building a cooling setup for a controller. I look at this photo and think about how early you started making things.", "You would find something that bothered you and actually try to fix it. An idea became a box, wires, parts, and something you could hold.", "You have so much talent, but I also saw how much time and effort you put into the things you cared about. I'm proud of you for keeping at it. 🛠️"], image: '/images/memories/photo-5.png', correct: true },
    { label: 'Cats', memo: ["You're usually the tech guy, busy with a game or something you're making. And then a cat appears, and suddenly this very soft side of you comes out.", "I love watching how much you care about the cats at home. The patience, the attention, the ridiculous amount of love you have for them. It's very cute.", "Honestly, this photo is very damaging to your cool tech guy reputation. 🐈"], image: '/images/memories/photo-6.jpg', correct: true },
    { label: 'Meme 3', correct: false }
];

app.get('/', (req, res) => {
    if (req.query.birthday === 'test') {
        res.render('desktop.njk', { testBirthday: true });
    } else {
        res.render('desktop.njk', { unlocked: req.cookies.unlocked === 'yes' });
    }
});

// this family question opens the gift; it is not a secure password.
let question = 'What is your absolute favorite character right now?';
app.post('/unlock', (req, res) => {
    let guess = req.body.answer;
    let testBirthday = req.body.testBirthday === 'yes';
    let correct = guess === 'pawbert' || guess === 'Pawbert';
    let tries = 0;
    if (req.cookies.jokeTries) tries = parseInt(req.cookies.jokeTries);
    tries = tries + 1;
    if (correct || tries >= 3) {
        res.cookie('unlocked', 'yes', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        res.cookie('jokeTries', 0, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        res.redirect('/desktop');
    } else {
        res.cookie('jokeTries', tries, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        res.render('desktop.njk', {
            question: question, jokeOpen: true, testBirthday: testBirthday,
            message: 'Not quite. Try again. Attempt ' + tries + ' of 3.'
        });
    }
});

app.post('/verify', (req, res) => {
    if (req.cookies.unlocked !== 'yes') return res.redirect('/');
    let correct = true;
    for (let i = 0; i < photos.length; i++) {
        let selected = req.body['photo' + i] === 'yes';
        if (selected !== photos[i].correct) {
            correct = false;
        }
    }

    let tries = 0;
    if (req.cookies.tries) {
        tries = parseInt(req.cookies.tries);
    }
    tries = tries + 1;
    if (correct || tries >= 3) {

        // remember passing for one day so refreshing doesn't restart the test
        res.cookie('passed', 'yes', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        res.cookie('tries', 0, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        res.redirect('/photo/1');
    } else {
        res.cookie('tries', tries, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
        let message = 'Not quite. Are you sure you’re not a robot?';
        if (tries === 2) {
            message = 'Try again. Check all nine images.';
        }
        res.render('captcha.njk', { photos: photos, message: message });
    }
});

// each folder is a route closing it returns to the empty desktop
app.get('/desktop', (req, res) => {
    if (req.cookies.unlocked === 'yes') {
        res.render('desktop.njk', { unlocked: true });
    } else {
        res.redirect('/');
    }
});

app.get('/folder/:folder', (req, res) => {
    if (req.cookies.unlocked !== 'yes') return res.redirect('/');
    let folder = req.params.folder;
    if (folder === 'photos' && req.cookies.passed !== 'yes') {
        res.render('captcha.njk', { photos: photos });
    } else if (folder === 'photos') {
        res.redirect('/photo/1');
    } else if (folder === 'letter' || folder === 'cake') {
        res.render('result.njk', { folder: folder });
    } else {
        res.redirect('/desktop');
    }
});

let memories = [];
for (let photo of photos) {
    if (photo.correct) memories.push(photo);
}

app.get('/photo/:number', (req, res) => {
    if (req.cookies.unlocked !== 'yes') return res.redirect('/');
    if (req.cookies.passed !== 'yes') return res.redirect('/folder/photos');
    let number = parseInt(req.params.number);
    if (number >= 1 && number <= memories.length) {
        res.render('viewer.njk', {
            photo: memories[number - 1], memories: memories,
            number: number, total: memories.length,
            previous: number - 1, next: number + 1,
            reveal: req.cookies['memory' + number] === 'yes'
        });
    } else {
        res.redirect('/photo/1');
    }
});

// use the same viewer after guessing. only the right item reveals the memo.
app.post('/photo/:number', (req, res) => {
    if (req.cookies.unlocked !== 'yes') return res.redirect('/');
    if (req.cookies.passed !== 'yes') return res.redirect('/folder/photos');
    let number = parseInt(req.params.number);
    if (!(number >= 1 && number <= memories.length)) return res.redirect('/photo/1');
    let photo = memories[number - 1];
    let reveal = req.body.item === photo.label || req.cookies['memory' + number] === 'yes';
    // remember this photo so he doesn't have to guess again when he comes back
    if (reveal) res.cookie('memory' + number, 'yes', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    res.render('viewer.njk', {
        photo: photo, memories: memories, number: number, total: memories.length,
        previous: number - 1, next: number + 1, reveal: reveal,
        message: 'hmm try another one'
    });
});

// pretend app windows for games and apps he usually use but never launch the real applications
app.get('/app/:app', (req, res) => {
    let title;
    let message;
    if (req.params.app === 'apex') {
        title = 'Apex';
        message = 'apex?? NOW?? 😭';
    }
    else if (req.params.app === 'blender') {
        title = 'Blender';
        message = 'pls no blender today';
    }
    else if (req.params.app === 'discord') {
        title = 'Discord';
        message = 'the group chat can wait 😭';
    }
    else if (req.params.app === 'games') {
        title = 'Games';
        message = 'wrong folder lol';
    }
    else if (req.params.app === 'minecraft') {
        title = 'Minecraft';
        message = 'NO mining rn';
    }
    else if (req.params.app === 'photoshop') {
        title = 'Photoshop';
        message = 'what are we editing rn 🤨';
    }
    else if (req.params.app === 'steam') {
        title = 'Steam';
        message = 'do NOT buy another game';
    }
    else if (req.params.app === 'bin') {
        title = 'Recycle Bin';
        message = 'nice try lol you’re still 22';
    }
    else if (req.params.app === 'cat') {
        title = 'cat.exe';
        message = 'you ran cat.exe 😭 what did you expect';
    }
    else return res.redirect('/');
    res.render('app.njk', {
        title: title, message: message, unlocked: req.cookies.unlocked === 'yes'
    });
});

// reset the cookie values so the next visit starts at the test again
app.post('/reset', (req, res) => {
    for (let i = 1; i <= memories.length; i++) {
        res.cookie('memory' + i, 'no', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    }
    res.cookie('unlocked', 'no', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    res.cookie('jokeTries', 0, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    res.cookie('passed', 'no', { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    res.cookie('tries', 0, { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) });
    res.redirect('/');
});

app.listen(8085, () => console.log('http://localhost:8085'));
