let meat = {
    "cook": 0,
    "combo": 0,
    "start": 0,
    "time": 0,
    "lastRating": 0,
    "endless": false,
    "controls": {
        "leftChef": {
            "swinging": false,
            "tired": false,
            "auto": true,
            "autoMode": "random",
            "autoTiming": 20,
            "miss": false,
            "missTime": 0,
            "lastHit": 0,
            "estTime": 0,
            "rating": "",
            "hits": [0,0,0,0],
            "control": "ArrowLeft"
        },
        "rightChef": {
            "swinging": false,
            "tired": false,
            "auto": true,
            "autoMode": "random",
            "autoTiming": 20,
            "miss": false,
            "missTime": 0,
            "lastHit": 0,
            "estTime": 0,
            "rating": "",
            "hits": [0,0,0,0],
            "control": "ArrowRight"
        }
    }
}

let rebinding = false
let rebind = ""

let logoScrollTimeout = ""

function checkKeys(){
    let keyKeys = Object.keys(key)

    for (let x = 0; x < keyKeys.length; x++){
        if (key[keyKeys[x]]){
            rebind = keyKeys[x]
        }
    }
}

function setChefBind(chef){
    rebinding = chef
    rebind = ""

    document.querySelector(".rebind").style.display = "block"
}

function gameloop(){
    if (key[meat.controls.leftChef.control] && !held.ArrowLeft && !meat.controls.leftChef.tired){
        held[meat.controls.leftChef.control] = true
        swingManual("leftChef")
    }

    if (key[meat.controls.rightChef.control] && !held.ArrowRight && !meat.controls.rightChef.tired){
        held[meat.controls.rightChef.control] = true
        swingManual("rightChef")
    }

    scrollParticles()

    if (rebinding != false){
        checkKeys()

        if (rebind != ""){
            meat.controls[rebinding].control = rebind
            rebinding = false
            rebind = ""

            document.querySelector(".rebind").style.display = "none"
        }
    }

    document.querySelector(`.leftInfo`).innerHTML = renderStrings([
        " C: " + meat.controls.leftChef.hits[0],
        "WD: " + meat.controls.leftChef.hits[1],
        " M: " + meat.controls.leftChef.hits[2],
        " R: " + meat.controls.leftChef.hits[3],
    ], "defaultAnti", "left")

    document.querySelector(`.rightInfo`).innerHTML = renderStrings([
        meat.controls.rightChef.hits[0] + " :C ",
        meat.controls.rightChef.hits[1] + " :WD",
        meat.controls.rightChef.hits[2] + " :M ",
        meat.controls.rightChef.hits[3] + " :R ",
    ], "defaultAnti", "right")

    document.querySelector(".infoBoard").innerHTML = renderStrings([`${meat.combo}x Combo`, `${meat.cook/100}% Cooked`, getDate(Date.now()-meat.start, ["m", "s"])], "defaultAnti")

    document.querySelector(".leftChefBind").innerHTML = renderStrings(["Left Chef Keybind", meat.controls.leftChef.control], "defaultAnti", "left")
    document.querySelector(".rightChefBind").innerHTML = renderStrings(["Right Chef Keybind", meat.controls.rightChef.control], "defaultAnti", "right")

    document.querySelector(".leftChefName").innerHTML = renderString(meat.controls.leftChef.auto?"CPU":"P1", "defaultAnti")
    document.querySelector(".rightChefName").innerHTML = renderString(meat.controls.rightChef.auto?"CPU":"P2", "defaultAnti")

    let dist = 768*Math.sin(Date.now()/74280)
    document.querySelector(".void").style.backgroundPosition = `${Math.round(-dist+(Math.sin(Date.now()/100000)*dist))}px ${Math.round(-dist+(Math.cos(Date.now()/100000)*dist))}px`
    document.querySelector(".node").style.backgroundPosition = `${Math.round(-dist+(Math.cos(Date.now()/80000)*dist))}px ${Math.round(-dist+(Math.sin(Date.now()/80000)*dist))}px`

    //document.querySelector(".sky").style.backgroundPosition = `${Math.round(-64*((Math.sin(Date.now()/8640)+1)/2))}px ${Math.round(-256*((Math.sin(Date.now()/86400)+1)/2))}px`
    
    if (meat.controls.leftChef.estTime-Date.now() < 318 && !(Date.now()-meat.controls.leftChef.lastHit < 500) && !(meat.controls.leftChef.estTime-Date.now() < meat.controls.leftChef.autoTiming && meat.controls.leftChef.auto)){
        document.querySelector(`.leftTimingMarker`).style.left = 19+(meat.controls.leftChef.estTime-Date.now()) + "px"
    }

    if (meat.controls.rightChef.estTime-Date.now() < 318 && !(Date.now()-meat.controls.rightChef.lastHit < 500) && !(meat.controls.rightChef.estTime-Date.now() < meat.controls.rightChef.autoTiming && meat.controls.rightChef.auto)){
        document.querySelector(`.rightTimingMarker`).style.right = 19+(meat.controls.rightChef.estTime-Date.now()) + "px"
    }
}

setInterval(gameloop, 0)

function swingManual(chef="leftChef"){

    if (meat.controls[chef].auto){return}

    meat.controls[chef].swinging = true
    meat.controls[chef].tired = true
    meat.controls[chef].lastHit = Date.now()

    if (meat.controls[chef].miss){
        let timing = Date.now() - meat.controls[chef].missTime

        if (timing < 200){
            document.querySelector(`.${chef.split("C")[0]}TimingMarker`).style[chef.split("C")[0]] = 19-timing + "px"
            document.querySelector(`.${chef.split("C")[0]}Rating`).innerHTML = renderString(`Miss (${timing}ms Late)`, "defaultAnti")
        }
    }

    playSound(`audio/${chef.split("C")[0]}Swing.mp3`, 25)

    setTimeout(()=>{meat.controls[chef].swinging = false}, 150)
    setTimeout(()=>{meat.controls[chef].tired = false}, 450)

    document.querySelector("."+chef).style.backgroundImage = "url(img/swing.png)"
    setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/swung.png)"}, 50)
    setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/readying.png)"; playSound(`audio/${chef.split("C")[0]}Swing2.mp3`, 25)}, 250)
    setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/ready.png)"}, 300)
}

function swing(chef="leftChef"){
    let antiChef = chef=="leftChef"?"rightChef":"leftChef"

    let height = 0
    let speed = 1500
    let timing = Date.now() - meat.controls[chef].lastHit
    let rating = ""
    
    if (meat.controls[chef].auto){
        timing = meat.controls[chef].autoTiming

        autoTimingSelect(chef)
    }
    
    if (timing >= 50 && timing <= 65){
        playSound(`audio/${chef.split("C")[0]}Perfect.mp3`)
        rating = "Congratulations"
        speed = 750
        height = 0

        meat.controls[chef].hits[0]++

        meat.cook += 100
    } else if (timing >= 30 && timing <= 85){
        playSound(`audio/${chef.split("C")[0]}Great.mp3`)
        rating = "Well Done"
        speed = 1000
        height = -8

        meat.controls[chef].hits[1]++

        meat.cook += 50
    } else if (timing <= 115){
        playSound(`audio/${chef.split("C")[0]}Good.mp3`)
        rating = "Medium"
        speed = 1250
        height = -16

        meat.controls[chef].hits[2]++

        meat.cook += 25
    } else {
        rating = "Rare"
        speed = 1500
        height = -24

        meat.controls[chef].hits[3]++

        meat.cook += 10
    }

    document.querySelector(`.${chef.split("C")[0]}TimingMarker`).style[chef.split("C")[0]] = 19 + timing + "px"
    document.querySelector(`.${chef}Name`).style.display = "none"

    meat.combo++

    let meatlets = [
        {
            "size": [4, 4],
            "img": ["img/meatlet1.png", false],
        },
        {
            "size": [2, 2],
            "img": ["img/meatlet2.png", false],
        },
        {
            "size": [1, 1],
            "img": ["img/meatlet3.png", false],
        }
    ]

    if (chef == "leftChef"){
        if (meat.cook >= 10000 && !meat.endless){
            spawnParticle([64, 128, 0], [512, -64+height, 0], speed+250, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
        } else {
            spawnParticle([64, 128, 0], [368, -48+height, 0], speed, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
        }

        for (let x = 0; x < 25; x++){
            let seed = Math.random()

            let seed2d = [Math.random(), Math.random()]
            spawnParticle([72, 136, 0], [-16+(128*seed2d[0]), -16-(32*seed2d[1]), 0], 750+(250*(seed2d[1]/2)*Math.floor(seed*3)), meatlets[Math.floor(seed*3)].img, meatlets[Math.floor(seed*2)+1].size, "yarc", "", 0.2+(Math.random()))
        }
    } else if (chef == "rightChef"){
        if (meat.cook >= 10000 && !meat.endless){
            spawnParticle([432, 128, 0], [-512, -64+height, 0], speed+250, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
        } else {
            spawnParticle([432, 128, 0], [-368, -48+height, 0], speed, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
        }

        for (let x = 0; x < 25; x++){
            let seed = Math.random()

            let seed2d = [Math.random(), Math.random()]
            spawnParticle([424, 136, 0], [16-(128*seed2d[0]), -16-(32*seed2d[1]), 0], 750+(250*(seed2d[1]/2)*Math.floor(seed*3)), meatlets[Math.floor(seed*3)].img, meatlets[Math.floor(seed*2)+1].size, "yarc", "", 0.2+(Math.random()))
        }
    }

    document.querySelector(`.${chef.split("C")[0]}Rating`).innerHTML = renderString(rating, "defaultAnti")

    if (meat.controls[chef].auto){
        playSound(`audio/${chef.split("C")[0]}Swing.mp3`, 25)

        document.querySelector("."+chef).style.backgroundImage = "url(img/swing.png)"
        setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/swung.png)"}, 50)
        setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/readying.png)"; playSound(`audio/${chef.split("C")[0]}Swing2.mp3`, 25)}, 250)
        setTimeout(()=>{document.querySelector("."+chef).style.backgroundImage = "url(img/ready.png)"}, 300)
    }

    meat.controls[antiChef].estTime = Date.now()+speed
    setTimeout(()=>{
        let timing = Date.now() - meat.controls[antiChef].lastHit
        if (timing > 100 && timing <= 500 && (meat.cook < 10000 || meat.endless)){
            document.querySelector(`.${antiChef.split("C")[0]}TimingMarker`).style[antiChef.split("C")[0]] = 20+timing + "px"
            document.querySelector(`.${antiChef.split("C")[0]}Rating`).innerHTML = renderString(`Miss (${timing-150}ms Early)`, "defaultAnti")
        } else if (timing > 100 && (meat.cook < 10000 || meat.endless)){
            document.querySelector(`.${antiChef.split("C")[0]}Rating`).innerHTML = renderString(`Miss`, "defaultAnti")
        }

        if (meat.controls[antiChef].swinging || meat.controls[antiChef].auto || (meat.cook >= 10000 && !meat.endless)){
            playSound(`audio/${antiChef.split("C")[0]}Smack${["-5", "-2.5", "", "2.5", "5"][Math.floor(Math.random()*5)]}.mp3`)
            
            if (meat.cook < 10000 || meat.endless){
                swing(antiChef)
            } else {
                end()
            }

            meat.time += speed
        } else if (chef == "rightChef"){
            meat.controls[antiChef].miss = true
            meat.controls[antiChef].missTime = Date.now()

            spawnParticle([64, 128, 0], [-96, -16, 0], 750, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
            setTimeout(()=>{end()}, 750)
        } else if (chef == "leftChef"){
            meat.controls[antiChef].miss = true
            meat.controls[antiChef].missTime = Date.now()

            spawnParticle([432, 128, 0], [96, -16, 0], 750, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
            setTimeout(()=>{end()}, 750)
        }
    }, speed)
}

function autoTimingSelect(chef){
    if (meat.controls[chef].autoMode == "congratulations"){
        meat.controls[chef].autoTiming = 60
    } else if (meat.controls[chef].autoMode == "wellDone"){
        meat.controls[chef].autoTiming = 40
    } else if (meat.controls[chef].autoMode == "medium"){
        meat.controls[chef].autoTiming = 20
    } else if (meat.controls[chef].autoMode == "rare"){
        meat.controls[chef].autoTiming = 120
    } else if (meat.controls[chef].autoMode == "random"){
        meat.controls[chef].autoTiming = 10 + Math.round(Math.random()*100)
    }
}

function start(){
    meat.combo = 0
    meat.cook = 0

    meat.time = 1500
    meat.start = Date.now()

    meat.controls.leftChef.miss = false
    meat.controls.rightChef.miss = false

    meat.controls.leftChef.hits = [0,0,0,0]
    meat.controls.rightChef.hits = [0,0,0,0]

    if (Math.random() > 0.5 || (meat.controls.rightChef.auto && !meat.controls.leftChef.auto)){
        spawnParticle([-80, 128, 0], [512, -128, 0], 1500, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")

        meat.controls.rightChef.estTime = Date.now()+1500
        setTimeout(()=>{
            if (meat.controls.rightChef.swinging || meat.controls.rightChef.auto){
                playSound(`audio/rightSmack${["-5", "-2.5", "", "2.5", "5"][Math.floor(Math.random()*5)]}.mp3`)
                swing("rightChef")
            } else {
                spawnParticle([432, 128, 0], [96, -16, 0], 750, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
                end()
            }
        }, 1500)
    } else {
        spawnParticle([576, 128, 0], [-512, -128, 0], 1500, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")

        meat.controls.leftChef.estTime = Date.now()+1500
        setTimeout(()=>{
            if (meat.controls.leftChef.swinging || meat.controls.leftChef.auto){
                playSound(`audio/leftSmack${["-5", "-2.5", "", "2.5", "5"][Math.floor(Math.random()*5)]}.mp3`)
                swing("leftChef")
            } else {
                spawnParticle([432, 128, 0], [96, -16, 0], 750, [`img/meatball${meat.cook<=10000?Math.floor(meat.cook/1000):10}.png`, false], [16, 16], "yarc", "meatball")
                end()
            }
        }, 1500)
    }
}

function end(){
    if (!meat.controls.leftChef.auto){
        uploadToLeaderboard(16496, meat.combo) // Endless Combo
        uploadToLeaderboard(16497, meat.time) // Endless Cooking Time
        uploadToLeaderboard(16498, meat.cook) // Endless Cooked %
        if (meat.cook >= 10000){
            uploadToLeaderboard(16494, meat.time) // Cooking Time
            uploadToLeaderboard(16495, meat.combo) // Hits To Cook
        }

        try {
            unlockMedal(94969, meat.cook >= 500)
            unlockMedal(94970, meat.cook >= 1000)
            unlockMedal(94971, meat.cook >= 2000)
            unlockMedal(94972, meat.cook >= 3500)
            unlockMedal(94973, meat.cook >= 5000)
            unlockMedal(94974, meat.cook >= 7500)
            unlockMedal(94975, meat.cook >= 10000)
            unlockMedal(94976, meat.cook >= 20000)
            unlockMedal(94977, meat.cook >= 50000)
            unlockMedal(94978, meat.cook >= 100000)
        } catch {}
    }

    let rank = "Uncooked"

    if (meat.cook >= 100000) {
        rank = "There is nothing left to cook."
    } else if (meat.cook >= 50000){
        rank = "Ash"
    } else if (meat.cook >= 20000){
        rank = "Burned"
    } else if (meat.cook >= 10000){
        rank = "Congratulations"
    } else if (meat.cook >= 7500){
        rank = "Well Done"
    } else if (meat.cook >= 5000){
        rank = "Medium Well"
    } else if (meat.cook >= 3500){
        rank = "Medium"
    } else if (meat.cook >= 2000){
        rank = "Medium Rare"
    } else if (meat.cook >= 1000){
        rank = "Rare"
    } else if (meat.cook >= 500){
        rank = "Extra Rare"
    }

    document.querySelector(".logo").style.marginTop = "-167px"
    document.querySelector(".gameEnd").innerHTML = renderStrings(
        [
            ``, ``,
            `The meatball was cooked ${meat.cook/100}%`,
            rank, ``,
            `The Chefs were cooking for ${meat.time/1000}s`,
            `They had a ${meat.combo} hit rally going`
        ], "defaultAnti"
    )

    document.querySelector(`.leftInfoEnd`).innerHTML = renderStrings([
        "     C: " + meat.controls.leftChef.hits[0],
        "    WD: " + meat.controls.leftChef.hits[1],
        "     M: " + meat.controls.leftChef.hits[2],
        "     R: " + meat.controls.leftChef.hits[3],
    ], "defaultAnti", "left")

    document.querySelector(`.rightInfoEnd`).innerHTML = renderStrings([
        meat.controls.rightChef.hits[0] + " :C     ",
        meat.controls.rightChef.hits[1] + " :WD    ",
        meat.controls.rightChef.hits[2] + " :M     ",
        meat.controls.rightChef.hits[3] + " :R     ",
    ], "defaultAnti", "right")

    try {
        clearInterval(logoScrollTimeout)
    } catch {}

    logoScrollTimeout = setTimeout(()=>{
        document.querySelector(".logo").style.transition = "5s margin-top ease"
        document.querySelector(".logo").style.marginTop = "0px"
    }, 15000)

    document.querySelector(".titleScreen").style.display = "block"
    document.querySelector(".gameplayInfo").style.display = "none"

    document.querySelector(".leftChefName").style.display = "none"
    document.querySelector(".rightChefName").style.display = "none"
}

function startGame(players, endless){
    if (players == 0){
        meat.controls.leftChef.auto = true
        meat.controls.rightChef.auto = true
    }

    if (players == 1){
        meat.controls.leftChef.auto = false
        meat.controls.rightChef.auto = true
    }

    if (players == 2){
        meat.controls.leftChef.auto = false
        meat.controls.rightChef.auto = false
    }

    meat.endless = endless

    if (players == 0){
        meat.endless = false
    }

    autoTimingSelect("leftChef")
    autoTimingSelect("rightChef")

    document.querySelector(".titleScreen").style.display = "none"
    document.querySelector(".gameplayInfo").style.display = "block"

    document.querySelector(".leftChefName").style.display = "block"
    document.querySelector(".rightChefName").style.display = "block"

    start()
}