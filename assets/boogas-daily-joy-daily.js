/* BOOGAS Daily Joy - Deterministic daily rotation across all 8 types (14 prompts each = 112 rituals) */
(function () {
  if (window.__boogasDailyJoyInit) return;
  window.__boogasDailyJoyInit = true;

  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  var CATEGORY_ORDER = ['coffee', 'pine', 'phone', 'utensils', 'music', 'dice', 'eye', 'footprints'];

  var LABEL_ALIASES = {
    coffee: 'coffee',
    outside: 'pine',
    nature: 'pine',
    pine: 'pine',
    people: 'phone',
    call: 'phone',
    phone: 'phone',
    food: 'utensils',
    eat: 'utensils',
    utensils: 'utensils',
    music: 'music',
    song: 'music',
    play: 'dice',
    game: 'dice',
    dice: 'dice',
    notice: 'eye',
    eye: 'eye',
    move: 'footprints',
    walk: 'footprints',
    step: 'footprints',
    footprints: 'footprints'
  };

  var DAILY_JOY_BANK = {
    coffee: [
      { prompt: 'MAKE A RITUAL OF COFFEE.', note: 'Slow down for five minutes and actually taste the first sip.', character: 'The Nomad' },
      { prompt: 'DRINK YOUR FIRST CUP STANDING BY A WINDOW.', note: 'Skip the desk for five minutes and watch the morning light move.', character: 'The Nomad' },
      { prompt: 'USE YOUR BEST MUG ON A RANDOM TUESDAY.', note: 'Good ceramics were made for ordinary mornings, not dusty shelves.', character: 'The Shaman' },
      { prompt: 'WARM THE MUG BEFORE YOU POUR.', note: 'One tiny extra step turns caffeine into a real ritual.', character: 'The Warrior' },
      { prompt: 'NO PHONE UNTIL THE LAST SIP.', note: 'Protect the quietest ten minutes of your whole day.', character: 'The Hunter' },
      { prompt: 'SMELL THE GROUNDS BEFORE BREWING.', note: 'Give your senses two seconds before your brain starts racing.', character: 'The Shaman' },
      { prompt: 'TRY YOUR COFFEE BLACK ONCE TODAY.', note: 'Notice the toast, cocoa, or nuttiness you usually cover up.', character: 'The Nomad' },
      { prompt: 'MAKE A SECOND CUP FOR SOMEONE ELSE.', note: 'Drop it on their desk without turning it into a meeting.', character: 'The Shaman' },
      { prompt: 'STEP OUTSIDE WITH YOUR HOT MUG.', note: 'Cold air and a warm handle beat every productivity hack.', character: 'The Hunter' },
      { prompt: 'ORDER FROM THE SMALLEST SPOT ON THE BLOCK.', note: 'Skip the chain app and hand your coin to a real human.', character: 'The Nomad' },
      { prompt: 'WRITE ONE LINE WHILE THE KETTLE BOILS.', note: 'Three minutes of honest ink beats thirty minutes of doomscrolling.', character: 'The Shaman' },
      { prompt: 'RINSE, GRIND, AND BREW WITH NO RUSH.', note: 'Speed steals half the flavour out of your morning.', character: 'The Warrior' },
      { prompt: 'SWAP ONE AFTERNOON COFFEE FOR HOT TEA.', note: 'Keep the warm-cup break without wrecking tonight’s sleep.', character: 'The Hunter' },
      { prompt: 'SIT WITH BOTH FEET FLAT FOR THREE SIPS.', note: 'Drop your shoulders, unclench your jaw, start the day on purpose.', character: 'The Warrior' }
    ],
    pine: [
      { prompt: 'GO OUTSIDE FOR TEN MINUTES.', note: 'No earbuds, no scroll. Notice the wind and the horizon.', character: 'The Hunter' },
      { prompt: 'PUT MORNING SUN ON YOUR FACE FIRST.', note: 'Real sky light wakes your body better than any screen.', character: 'The Hunter' },
      { prompt: 'WALK UNDER TREES WITHOUT EARBUDS.', note: 'Let birds, tyres, and wind replace the background chatter.', character: 'The Nomad' },
      { prompt: 'FIND THE HIGHEST VIEW NEAR YOU.', note: 'A bridge, hill, or rooftop resets how big your problems feel.', character: 'The Hunter' },
      { prompt: 'SIT ON A BENCH AND DO ABSOLUTELY NOTHING.', note: 'Five minutes of boredom is where good ideas hide.', character: 'The Shaman' },
      { prompt: 'TOUCH REAL BARK, STONE, OR COLD GRASS.', note: 'Your hands spend too long on glass and plastic.', character: 'The Shaman' },
      { prompt: 'CATCH FIVE MINUTES OF SUNSET TODAY.', note: 'Mark the end of the workday with the sky instead of a tab.', character: 'The Nomad' },
      { prompt: 'WALK IN THE WEATHER ANYWAY.', note: 'A hoodie beats waiting around for a perfect forecast.', character: 'The Warrior' },
      { prompt: 'TAKE A DIFFERENT STREET HOME.', note: 'New corners wake up parts of your brain autopilot shuts off.', character: 'The Hunter' },
      { prompt: 'EAT YOUR LUNCH ON A PARK BENCH.', note: 'Fresh air digests better than fluorescent office lights.', character: 'The Nomad' },
      { prompt: 'COUNT THREE DIFFERENT KINDS OF CLOUDS.', note: 'Look up once today - the horizon is wider than a feed.', character: 'The Shaman' },
      { prompt: 'OPEN EVERY WINDOW FOR TEN MINUTES.', note: 'Bring the outside indoors and swap stale room air for crisp sky.', character: 'The Warrior' },
      { prompt: 'FOLLOW A PATH YOU ALWAYS WALK PAST.', note: 'Give yourself a ten-minute detour with zero destination.', character: 'The Hunter' },
      { prompt: 'STEP OUT AT DUSK AND CHECK FOR STARS.', note: 'Even one bright dot puts Tuesday in proper perspective.', character: 'The Nomad' }
    ],
    phone: [
      { prompt: 'CALL SOMEONE YOU MISS.', note: 'Send the message. Make the plan. Make time for your tribe.', character: 'The Shaman' },
      { prompt: 'SEND A 20-SECOND VOICE NOTE TO A FRIEND.', note: 'Real laughter beats typing haha into a grey rectangle.', character: 'The Shaman' },
      { prompt: 'TEXT SOMEONE JUST TO SAY THANKS.', note: 'No favour, no follow-up - just genuine credit where it’s due.', character: 'The Nomad' },
      { prompt: 'ASK AN OLDER RELATIVE ONE GOOD STORY.', note: 'You’ll remember their answer long after tonight’s news fades.', character: 'The Shaman' },
      { prompt: 'LOCK IN A REAL DINNER DATE THIS WEEK.', note: 'Stop saying "let’s catch up soon" and drop a day on the calendar.', character: 'The Warrior' },
      { prompt: 'COMPLIMENT A STRANGER AND KEEP WALKING.', note: 'Clean, quick, zero awkwardness - instant upgrade for both days.', character: 'The Nomad' },
      { prompt: 'REPLY TO THE MESSAGE YOU’VE BEEN AVOIDING.', note: 'Clear the mental tab with one honest, short sentence.', character: 'The Warrior' },
      { prompt: 'MAKE EYE CONTACT WITH THE CASHIER.', note: 'Say hello like a neighbour, not a barcode scanner.', character: 'The Shaman' },
      { prompt: 'SHARE A PHOTO FROM AN OLD TRIP.', note: 'Remind someone of a day you both laughed too hard.', character: 'The Hunter' },
      { prompt: 'CHECK IN ON THE FRIEND WHO ALWAYS CHECKS IN.', note: 'Strong people rarely ask first - go first today.', character: 'The Warrior' },
      { prompt: 'INVITE SOMEONE FOR A WALK, NOT A MEETING.', note: 'Shoulder-to-shoulder outside makes honest conversation easy.', character: 'The Hunter' },
      { prompt: 'SAY "I APPRECIATE YOU" OUT LOUD.', note: 'Do it while they’re standing right there in the kitchen.', character: 'The Shaman' },
      { prompt: 'DROP A BOOK OR SONG LINK TO ONE PERSON.', note: 'Curate something human instead of letting an algorithm guess.', character: 'The Nomad' },
      { prompt: 'LEAVE YOUR PHONE FACE-DOWN AT THE TABLE.', note: 'Full attention is the rarest gift in the modern world.', character: 'The Warrior' }
    ],
    utensils: [
      { prompt: 'EAT SOMETHING GOOD. WITHOUT YOUR PHONE.', note: 'Real food deserves your full presence - guard the table.', character: 'The Warrior' },
      { prompt: 'COOK WITH FIVE REAL INGREDIENTS OR FEWER.', note: 'Salt, fat, acid, heat, and patience beat a wall of packets.', character: 'The Warrior' },
      { prompt: 'BREAK OFF ONE SQUARE OF DARK CHOCOLATE.', note: 'Let it melt slowly instead of chewing on autopilot.', character: 'The Nomad' },
      { prompt: 'PUT LEFTOVERS ON A PROPER PLATE.', note: 'Never eat a good meal standing over the sink like a raccoon.', character: 'The Shaman' },
      { prompt: 'DRINK A FULL GLASS OF COLD WATER FIRST.', note: 'Half of feeling sluggish is just forgetting to hydrate.', character: 'The Hunter' },
      { prompt: 'MAKE BREAKFAST LIKE IT’S SUNDAY.', note: 'Eggs, warm toast, sea salt - Tuesday deserves it too.', character: 'The Nomad' },
      { prompt: 'SEASON WITH SOMETHING FRESH.', note: 'Lemon zest, cracked pepper, or herbs change a whole bowl.', character: 'The Shaman' },
      { prompt: 'TRY ONE FRUIT OR VEGETABLE YOU RARELY BUY.', note: 'Keep dinner curious instead of repeating the same four meals.', character: 'The Hunter' },
      { prompt: 'SLOW DOWN FOR THE FIRST THREE BITES.', note: 'Notice crunch, heat, and salt before your brain jumps ahead.', character: 'The Shaman' },
      { prompt: 'CLEAN THE COUNTER BEFORE YOU COOK.', note: 'Clear space makes even a simple dinner feel calm and sharp.', character: 'The Warrior' },
      { prompt: 'SHARE A SNACK WITH SOMEONE NEARBY.', note: 'Food tastes better the moment you split it in half.', character: 'The Nomad' },
      { prompt: 'ROAST SOMETHING UNTIL THE EDGES CRISP.', note: 'A little char turns humble vegetables into campfire magic.', character: 'The Hunter' },
      { prompt: 'ADD ONE EXTRA GLASS OF WATER BEFORE DINNER.', note: 'Simple fuel, steady energy, zero complicated routines.', character: 'The Warrior' },
      { prompt: 'MAKE ONE HOMEMADE THING THIS WEEK.', note: 'Dressing, soup, sourdough, or oats - start with what’s in your cupboard.', character: 'The Nomad' }
    ],
    music: [
      { prompt: 'PUT YOUR FAVOURITE SONG ON AGAIN.', note: 'Play it loud enough to move your shoulders.', character: 'The Nomad' },
      { prompt: 'LISTEN TO ONE FULL ALBUM START TO FINISH.', note: 'No skipping, no shuffling - let the artist pace your afternoon.', character: 'The Nomad' },
      { prompt: 'REPLAY A TRACK FROM WHEN YOU WERE 16.', note: 'Instant time machine back to loud speakers and big plans.', character: 'The Hunter' },
      { prompt: 'MAKE A 3-SONG KITCHEN CLEANUP PLAYLIST.', note: 'Ten good minutes of rhythm beats staring at the dishes.', character: 'The Warrior' },
      { prompt: 'PICK A GENRE YOU KNOW NOTHING ABOUT.', note: 'Jazz, Ethiopian funk, folk guitar - surprise your ears today.', character: 'The Shaman' },
      { prompt: 'HUM OR SING IN THE SHOWER LIKE YOU MEAN IT.', note: 'Bad acoustics and full volume count as therapy.', character: 'Boogsy' },
      { prompt: 'GO SILENT FOR TWENTY MINUTES.', note: 'Silence is the reset button that makes music hit harder later.', character: 'The Hunter' },
      { prompt: 'LISTEN TO ONE SONG WITH YOUR EYES CLOSED.', note: 'Give the bassline and drums your whole attention for three minutes.', character: 'The Shaman' },
      { prompt: 'PUT ON INSTRUMENTAL MUSIC TO FOCUS.', note: 'Let drums and keys keep the tempo while words stay out of the way.', character: 'The Nomad' },
      { prompt: 'PLAY A TRACK THAT MAKES YOU WALK FASTER.', note: 'Let the BPM put a real spring back into your commute.', character: 'The Warrior' },
      { prompt: 'ASK SOMEONE FOR THEIR CURRENT OBSESSION SONG.', note: 'Better than every curated algorithm feed combined.', character: 'The Shaman' },
      { prompt: 'SWITCH FROM PODCASTS TO MUSIC TODAY.', note: 'Give your brain a break from constant talking heads.', character: 'The Hunter' },
      { prompt: 'LISTEN TO A LIVE RECORDING TONIGHT.', note: 'Crowd noise and imperfect vocals make the room feel warmer.', character: 'The Nomad' },
      { prompt: 'END THE EVENING WITH ONE CALM SONG.', note: 'Signal to your nervous system that the fire is burning low.', character: 'The Shaman' }
    ],
    dice: [
      { prompt: 'PLAY SOMETHING YOU ARE TERRIBLE AT.', note: 'Winning is optional. Curiosity is the point.', character: 'Boogsy' },
      { prompt: 'DRAW SOMETHING BAD WITH A THICK PEN.', note: 'Ten ugly seconds beat zero attempts at perfection.', character: 'Boogsy' },
      { prompt: 'SHUFFLE A DECK OF CARDS TONIGHT.', note: 'Tactile games keep everybody off their phone for an hour.', character: 'The Shaman' },
      { prompt: 'TAKE A SILLY DETOUR FOR NO GOOD REASON.', note: 'Peek inside the weird shop or side alley you always rush past.', character: 'The Nomad' },
      { prompt: 'BUILD OR FIX ONE TINY THING WITH YOUR HANDS.', note: 'A loose hinge, bike chain, or button - small wins hit deep.', character: 'The Warrior' },
      { prompt: 'SOLVE A CROSSWORD OR PUZZLE ON PAPER.', note: 'Pen marks and smudges feel way better than blue pixels.', character: 'The Shaman' },
      { prompt: 'LEARN ONE USELESS BUT COOL TRICK.', note: 'Coin roll, knot, card cut, or origami frog - play for play’s sake.', character: 'Boogsy' },
      { prompt: 'REARRANGE ONE CORNER OF YOUR ROOM.', note: 'Moving a lamp and chair wakes up the whole space.', character: 'The Nomad' },
      { prompt: 'THROW, CATCH, OR BOUNCE SOMETHING TODAY.', note: 'Hand-eye play reminds your body it isn’t just a head taxi.', character: 'The Hunter' },
      { prompt: 'COOK A MEAL FROM A RANDOM COUNTRY.', note: 'Spin a map, grab one spice, enjoy the experiment.', character: 'The Nomad' },
      { prompt: 'PUT ON YOUR WEIRDEST GOOD SOCKS.', note: 'Tiny private rebellion makes serious days way lighter.', character: 'Boogsy' },
      { prompt: 'TAKE THREE PHOTOS OF JUST SHADOWS.', note: 'Turn a boring walk into a two-minute scavenger hunt.', character: 'The Hunter' },
      { prompt: 'TRY A 60-SECOND BALANCING CHALLENGE.', note: 'Stand on one foot while brushing your teeth. Wobbly counts.', character: 'The Warrior' },
      { prompt: 'LEAVE A FUNNY DOODLE FOR SOMEONE TO FIND.', note: 'Zero cost, guaranteed smile later today.', character: 'Boogsy' }
    ],
    eye: [
      { prompt: 'NOTICE SOMETHING YOU USUALLY IGNORE.', note: 'The extraordinary stuff is hiding right in plain sight.', character: 'The Shaman' },
      { prompt: 'SPOT THREE GOOD DETAILS ON YOUR STREET.', note: 'An old tile, a brass knob, a crooked sign - look like a tourist.', character: 'The Shaman' },
      { prompt: 'WATCH WHERE THE SUN LANDS ON YOUR WALL.', note: 'Afternoon light shifts every minute when you actually pause.', character: 'The Nomad' },
      { prompt: 'NAME FIVE SOUNDS YOU CAN HEAR RIGHT NOW.', note: 'Instant anchor back into the room you’re standing in.', character: 'The Hunter' },
      { prompt: 'WEAR SOMETHING FOR HOW IT FEELS, NOT LOOKS.', note: 'Heavy cotton and broken-in seams quiet the mind all day.', character: 'The Warrior' },
      { prompt: 'NOTICE ONE THING THAT IS WORKING WELL.', note: 'Your brain scans for bugs all day - give credit to the good stuff.', character: 'The Shaman' },
      { prompt: 'LOOK AT THE SKY BEFORE CHECKING YOUR SCREEN.', note: 'Weather before notifications. Always.', character: 'The Hunter' },
      { prompt: 'SPOT SOMETHING OLDER THAN YOU TODAY.', note: 'A stone wall, oak tree, or bridge keeps today nicely humble.', character: 'The Nomad' },
      { prompt: 'CATCH YOURSELF CLENCHING YOUR JAW.', note: 'Drop your tongue, relax your brow, exhale all the way out.', character: 'The Warrior' },
      { prompt: 'NOTICE THE WEIGHT OF YOUR MUG OR KEYCHAIN.', note: 'Good physical objects reward you for slowing down.', character: 'The Nomad' },
      { prompt: 'MEMORISE ONE TREE ON YOUR DAILY ROUTE.', note: 'Watch it shift a little closer to the next season each week.', character: 'The Hunter' },
      { prompt: 'READ THE SMALL PRINT ON A GOOD LABEL.', note: 'Know who made the things you touch every single day.', character: 'The Shaman' },
      { prompt: 'WRITE DOWN ONE MOMENT THAT MADE YOU LAUGH.', note: 'Memory leaks fast - save the good receipt before midnight.', character: 'Boogsy' },
      { prompt: 'PAUSE AT ONE DOORWAY AND RESET.', note: 'Leave the last room’s stress outside the threshold.', character: 'The Warrior' }
    ],
    footprints: [
      { prompt: 'MOVE LIKE YOU WEREN’T BUILT FOR A CHAIR.', note: 'Stretch, take the stairs, or walk the long way round. Put a real bounce back in your step.', character: 'The Warrior' },
      { prompt: 'TAKE EVERY STAIRCASE LIKE A SHORTCUT.', note: 'Free leg work baked straight into a normal Tuesday.', character: 'The Warrior' },
      { prompt: 'HANG FROM A BAR OR DOORFRAME FOR 30 SECONDS.', note: 'Undo six hours of laptop posture in half a minute.', character: 'The Warrior' },
      { prompt: 'WALK TEN MINUTES RIGHT AFTER LUNCH.', note: 'Steadies your energy better than a third espresso.', character: 'The Hunter' },
      { prompt: 'SIT ON THE FLOOR FOR TEN MINUTES.', note: 'Stretch your hips and ankles while reading or talking.', character: 'The Shaman' },
      { prompt: 'WALK FAST ENOUGH TO FEEL YOUR ARMS SWING.', note: 'Turn an errand into a reset without needing gym clothes.', character: 'The Hunter' },
      { prompt: 'DO TEN SLOW SHOULDER ROLLS RIGHT NOW.', note: 'Your ears and shoulders are not meant to be roommates.', character: 'The Warrior' },
      { prompt: 'TAKE A PHONE CALL PACING AROUND.', note: 'Standing and walking wakes up sharper ideas than slumped sitting.', character: 'The Nomad' },
      { prompt: 'HOP OFF ONE STOP EARLY AND WALK.', note: 'Buy yourself ten bonus minutes of daylight before getting home.', character: 'The Nomad' },
      { prompt: 'STRETCH YOUR CALVES WHILE THE KETTLE HEATS.', note: 'Stack movement onto habits you already do every day.', character: 'The Shaman' },
      { prompt: 'GO BAREFOOT ON REAL FLOOR OR GRASS.', note: 'Wake up your feet after a day wrapped in rubber soles.', character: 'The Hunter' },
      { prompt: 'CARRY YOUR GROCERIES LIKE A CAVEMAN.', note: 'Walk straight, grip strong, skip the tiny trolley when you can.', character: 'The Warrior' },
      { prompt: 'DO FIVE DEEP SQUATS BETWEEN TASKS.', note: 'Zero sweat, instant blood flow back to your head.', character: 'Boogsy' },
      { prompt: 'TAKE THE LONG WAY TO THE WATER.', note: 'Pick the farthest tap, park farther back, earn a few extra steps.', character: 'The Nomad' }
    ]
  };

  function getActiveDate() {
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = params.get('joy_day');
      if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        var parts = raw.split('-').map(Number);
        return { year: parts[0], month: parts[1] - 1, day: parts[2], isOverride: true };
      }
    } catch (_err) {
      /* ignore URLSearchParams errors */
    }
    var now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate(), isOverride: false };
  }

  function resolveCategory(tile, idx) {
    var cat = String(tile.getAttribute('data-joy-category') || '').trim().toLowerCase();
    if (DAILY_JOY_BANK[cat]) return cat;
    var lbl = String(tile.getAttribute('data-joy-label') || tile.textContent || '').trim().toLowerCase();
    if (LABEL_ALIASES[lbl]) return LABEL_ALIASES[lbl];
    var keys = Object.keys(LABEL_ALIASES);
    for (var i = 0; i < keys.length; i++) {
      if (lbl.indexOf(keys[i]) !== -1) return LABEL_ALIASES[keys[i]];
    }
    return CATEGORY_ORDER[idx % CATEGORY_ORDER.length];
  }

  function resolveAvatar(character, avatarMap) {
    if (!avatarMap) return '';
    var c = String(character || '').toLowerCase();
    if (c.indexOf('warrior') !== -1) return avatarMap.warrior || '';
    if (c.indexOf('hunter') !== -1) return avatarMap.hunter || '';
    if (c.indexOf('shaman') !== -1) return avatarMap.shaman || '';
    return avatarMap.nomad || '';
  }

  function applyDailyJoys() {
    var dateInfo = getActiveDate();
    var dayNumber = Math.floor(Date.UTC(dateInfo.year, dateInfo.month, dateInfo.day) / 86400000);
    var editionLabel = 'DAILY EDITION · ' + MONTHS[dateInfo.month] + ' ' + dateInfo.day;

    var hosts = document.querySelectorAll('boogas-daily-joy');
    for (var h = 0; h < hosts.length; h++) {
      var host = hosts[h];
      var avatarMap = null;
      var rawAvatars = host.getAttribute('data-joy-avatars');
      if (rawAvatars) {
        try {
          avatarMap = JSON.parse(rawAvatars);
        } catch (_err) {
          avatarMap = null;
        }
      }

      var editionEl = host.querySelector('[data-joy-edition]');
      if (editionEl) editionEl.textContent = editionLabel;

      var tiles = host.querySelectorAll('[data-joy-index]');
      var activeIdx = 0;
      for (var t = 0; t < tiles.length; t++) {
        var tile = tiles[t];
        if (tile.getAttribute('aria-pressed') === 'true') activeIdx = t;

        var catKey = resolveCategory(tile, t);
        var pool = DAILY_JOY_BANK[catKey];
        if (!pool || !pool.length) continue;

        var catIdx = CATEGORY_ORDER.indexOf(catKey);
        if (catIdx < 0) catIdx = t;
        var entry = pool[((dayNumber + catIdx * 3) % pool.length + pool.length) % pool.length];

        tile.setAttribute('data-joy-prompt', entry.prompt);
        tile.setAttribute('data-joy-note', entry.note);
        tile.setAttribute('data-joy-messenger', entry.character);

        if (tile.getAttribute('data-joy-custom-illustration') !== 'true') {
          var nextImg = resolveAvatar(entry.character, avatarMap);
          if (nextImg) tile.setAttribute('data-joy-illustration', nextImg);
        }
      }

      if (tiles.length) {
        if (typeof host.selectPrompt === 'function') {
          host.selectPrompt(activeIdx, false);
        } else {
          var activeTile = tiles[activeIdx];
          var headlineEl = host.querySelector('[data-joy-headline]');
          var detailEl = host.querySelector('[data-joy-detail]');
          var characterEl = host.querySelector('[data-joy-character]');
          var illustrationEl = host.querySelector('img[data-joy-illustration]');
          if (headlineEl) headlineEl.textContent = activeTile.getAttribute('data-joy-prompt') || '';
          if (detailEl) detailEl.textContent = activeTile.getAttribute('data-joy-note') || '';
          if (characterEl) characterEl.textContent = activeTile.getAttribute('data-joy-messenger') || 'The Nomad';
          if (illustrationEl) {
            var imgUrl = activeTile.getAttribute('data-joy-illustration');
            if (imgUrl) {
              illustrationEl.src = imgUrl;
              illustrationEl.hidden = false;
            }
          }
        }
      }
    }

    return dateInfo;
  }

  function scheduleMidnightRefresh() {
    var now = new Date();
    var nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    var ms = Math.max(1000, nextMidnight.getTime() - now.getTime());
    window.setTimeout(function () {
      applyDailyJoys();
      scheduleMidnightRefresh();
    }, ms);
  }

  function init() {
    var dateInfo = applyDailyJoys();
    if (!dateInfo.isOverride) {
      scheduleMidnightRefresh();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
