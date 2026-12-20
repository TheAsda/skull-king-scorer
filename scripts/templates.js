(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["history.njk"] = (function() {
function root(env, context, frame, runtime, cb) {
var lineno = 0;
var colno = 0;
var output = "";
try {
var parentTemplate = null;
if(runtime.contextOrFrameLookup(context, frame, "end")) {
output += "\n  ";
if(runtime.contextOrFrameLookup(context, frame, "provisional")) {
output += "\n    <p class=\"provisional\">Раунд ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "end"), env.opts.autoescape);
output += " · идёт подсчёт</p>\n  ";
;
}
else {
output += "\n    <p>После ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "end"), env.opts.autoescape);
output += "-го раунда</p>\n  ";
;
}
output += "\n  <ol class=\"ranking\">\n    ";
frame = frame.push();
var t_3 = runtime.contextOrFrameLookup(context, frame, "results");
if(t_3) {t_3 = runtime.fromIterator(t_3);
var t_2 = t_3.length;
for(var t_1=0; t_1 < t_3.length; t_1++) {
var t_4 = t_3[t_1];
frame.set("player", t_4);
frame.set("loop.index", t_1 + 1);
frame.set("loop.index0", t_1);
frame.set("loop.revindex", t_2 - t_1);
frame.set("loop.revindex0", t_2 - t_1 - 1);
frame.set("loop.first", t_1 === 0);
frame.set("loop.last", t_1 === t_2 - 1);
frame.set("loop.length", t_2);
output += "\n      <li";
if(!runtime.contextOrFrameLookup(context, frame, "provisional")) {
output += " value=\"";
output += runtime.suppressValue(runtime.memberLookup((t_4),"rank"), env.opts.autoescape);
output += "\"";
;
}
output += ">\n        <details data-player=\"";
output += runtime.suppressValue(runtime.memberLookup((t_4),"index"), env.opts.autoescape);
output += "\">\n          <summary>\n            ";
if(!runtime.contextOrFrameLookup(context, frame, "provisional")) {
output += "<span class=\"place\">";
output += runtime.suppressValue(runtime.memberLookup((t_4),"rank"), env.opts.autoescape);
output += "</span>";
;
}
output += "\n            <span class=\"emblem seat-";
output += runtime.suppressValue(runtime.memberLookup((t_4),"index"), env.opts.autoescape);
output += "\"><svg aria-hidden=\"true\"><use href=\"#seat-";
output += runtime.suppressValue(runtime.memberLookup((t_4),"index"), env.opts.autoescape);
output += "\"/></svg></span>\n            <span>";
output += runtime.suppressValue(runtime.memberLookup((t_4),"name"), env.opts.autoescape);
output += "</span>\n            ";
if(runtime.contextOrFrameLookup(context, frame, "provisional") && runtime.memberLookup((runtime.memberLookup((runtime.memberLookup((t_4),"scores")),runtime.contextOrFrameLookup(context, frame, "end") - 1)),"value") == "–") {
output += "<small>Ждём взятки</small>";
;
}
output += "\n            <strong>";
output += runtime.suppressValue(env.getFilter("replace").call(context, env.getFilter("string").call(context, runtime.memberLookup((t_4),"total")),"-","−"), env.opts.autoescape);
output += "</strong>\n            <svg aria-hidden=\"true\"><use href=\"#down\"/></svg>\n          </summary>\n          ";
frame = frame.push();
var t_7 = runtime.memberLookup((t_4),"scores");
if(t_7) {t_7 = runtime.fromIterator(t_7);
var t_6 = t_7.length;
for(var t_5=0; t_5 < t_7.length; t_5++) {
var t_8 = t_7[t_5];
frame.set("score", t_8);
frame.set("loop.index", t_5 + 1);
frame.set("loop.index0", t_5);
frame.set("loop.revindex", t_6 - t_5);
frame.set("loop.revindex0", t_6 - t_5 - 1);
frame.set("loop.first", t_5 === 0);
frame.set("loop.last", t_5 === t_6 - 1);
frame.set("loop.length", t_6);
output += "\n            <a href=\"?round=";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index"), env.opts.autoescape);
output += "\">\n              Раунд ";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index"), env.opts.autoescape);
output += "\n              <strong class=\"";
output += runtime.suppressValue((runtime.memberLookup((t_8),"loss")?"loss":""), env.opts.autoescape);
output += "\">";
output += runtime.suppressValue(runtime.memberLookup((t_8),"value"), env.opts.autoescape);
output += "</strong>\n              <svg aria-hidden=\"true\"><use href=\"#forward\"/></svg>\n            </a>\n          ";
;
}
}
frame = frame.pop();
output += "\n        </details>\n      </li>\n    ";
;
}
}
frame = frame.pop();
output += "\n  </ol>\n  ";
if(runtime.contextOrFrameLookup(context, frame, "provisional")) {
output += "<p class=\"ranking-note\">Места появятся после проверки взяток.</p>";
;
}
output += "\n";
;
}
else {
output += "\n  <p>Места игроков появятся после первого раунда.</p>\n";
;
}
output += "\n";
if(parentTemplate) {
parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);
} else {
cb(null, output);
}
;
} catch (e) {
  cb(runtime.handleError(e, lineno, colno));
}
}
return {
root: root
};

})();
})();
(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["players-names.njk"] = (function() {
function root(env, context, frame, runtime, cb) {
var lineno = 0;
var colno = 0;
var output = "";
try {
var parentTemplate = null;
frame = frame.push();
var t_3 = (lineno = 0, colno = 17, runtime.callWrap(runtime.contextOrFrameLookup(context, frame, "range"), "range", context, [runtime.contextOrFrameLookup(context, frame, "playersCount")]));
if(t_3) {t_3 = runtime.fromIterator(t_3);
var t_2 = t_3.length;
for(var t_1=0; t_1 < t_3.length; t_1++) {
var t_4 = t_3[t_1];
frame.set("i", t_4);
frame.set("loop.index", t_1 + 1);
frame.set("loop.index0", t_1);
frame.set("loop.revindex", t_2 - t_1);
frame.set("loop.revindex0", t_2 - t_1 - 1);
frame.set("loop.first", t_1 === 0);
frame.set("loop.last", t_1 === t_2 - 1);
frame.set("loop.length", t_2);
output += "\n  <label class=\"seat\">\n    <span class=\"emblem seat-";
output += runtime.suppressValue(t_4, env.opts.autoescape);
output += "\" aria-hidden=\"true\"><svg><use href=\"#seat-";
output += runtime.suppressValue(t_4, env.opts.autoescape);
output += "\"/></svg></span>\n    <input aria-label=\"Игрок ";
output += runtime.suppressValue(t_4 + 1, env.opts.autoescape);
output += "\" type=\"text\" name=\"player-";
output += runtime.suppressValue(t_4, env.opts.autoescape);
output += "\" autocomplete=\"off\"\n      placeholder=\"Игрок ";
output += runtime.suppressValue(t_4 + 1, env.opts.autoescape);
output += "\" value=\"";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "players")),t_4) || "", env.opts.autoescape);
output += "\" enterkeyhint=\"";
output += runtime.suppressValue((runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"last")?"done":"next"), env.opts.autoescape);
output += "\"/>\n  </label>\n";
;
}
}
frame = frame.pop();
output += "\n";
if(parentTemplate) {
parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);
} else {
cb(null, output);
}
;
} catch (e) {
  cb(runtime.handleError(e, lineno, colno));
}
}
return {
root: root
};

})();
})();
(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["results.njk"] = (function() {
function root(env, context, frame, runtime, cb) {
var lineno = 0;
var colno = 0;
var output = "";
try {
var parentTemplate = null;
output += "<div class=\"victory\">\n  <svg viewBox=\"0 0 160 64\" aria-hidden=\"true\" class=\"prize\">\n    <use href=\"#crown\" x=\"54\" y=\"5\" width=\"52\" height=\"52\"/>\n    <path d=\"M43 36 19 42m22-17-31-3m36-7L29 6m88 30 24 6m-22-17 31-3m-36-7 17-9\"/>\n    <path fill=\"currentColor\" stroke=\"none\" d=\"m44 45 2.5 7 6.5 2-6.5 2-2.5 7-2.5-7-6.5-2 6.5-2Zm72 0 2.5 7 6.5 2-6.5 2-2.5 7-2.5-7-6.5-2 6.5-2Z\"/>\n  </svg>\n  <h1>";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "winners"), env.opts.autoescape);
output += "</h1>\n  <p>";
output += runtime.suppressValue((runtime.contextOrFrameLookup(context, frame, "tied")?"Победители":"Победитель"), env.opts.autoescape);
output += " · <strong>";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "points"), env.opts.autoescape);
output += "</strong></p>\n</div>\n<div class=\"title-row\">\n  <h2>Итоги игры</h2>\n  <span>";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "rounds"), env.opts.autoescape);
output += "</span>\n</div>\n<ol class=\"standings\">\n  ";
frame = frame.push();
var t_3 = runtime.contextOrFrameLookup(context, frame, "results");
if(t_3) {t_3 = runtime.fromIterator(t_3);
var t_2 = t_3.length;
for(var t_1=0; t_1 < t_3.length; t_1++) {
var t_4 = t_3[t_1];
frame.set("player", t_4);
frame.set("loop.index", t_1 + 1);
frame.set("loop.index0", t_1);
frame.set("loop.revindex", t_2 - t_1);
frame.set("loop.revindex0", t_2 - t_1 - 1);
frame.set("loop.first", t_1 === 0);
frame.set("loop.last", t_1 === t_2 - 1);
frame.set("loop.length", t_2);
output += "\n    <li value=\"";
output += runtime.suppressValue(runtime.memberLookup((t_4),"rank"), env.opts.autoescape);
output += "\">\n      <details>\n        <summary>\n          <span class=\"rank\">";
output += runtime.suppressValue(runtime.memberLookup((t_4),"rank"), env.opts.autoescape);
output += "</span>\n          <span class=\"emblem seat-";
output += runtime.suppressValue(runtime.memberLookup((t_4),"index"), env.opts.autoescape);
output += "\" aria-hidden=\"true\"><svg><use href=\"#seat-";
output += runtime.suppressValue(runtime.memberLookup((t_4),"index"), env.opts.autoescape);
output += "\"/></svg></span>\n          <span class=\"name\">";
output += runtime.suppressValue(runtime.memberLookup((t_4),"name"), env.opts.autoescape);
output += "</span>\n          <strong>";
output += runtime.suppressValue(env.getFilter("replace").call(context, env.getFilter("string").call(context, runtime.memberLookup((t_4),"total")),"-","−"), env.opts.autoescape);
output += "</strong>\n          <svg aria-hidden=\"true\"><use href=\"#down\"/></svg>\n        </summary>\n        <ol class=\"breakdown\">\n          ";
frame = frame.push();
var t_7 = runtime.memberLookup((t_4),"scores");
if(t_7) {t_7 = runtime.fromIterator(t_7);
var t_6 = t_7.length;
for(var t_5=0; t_5 < t_7.length; t_5++) {
var t_8 = t_7[t_5];
frame.set("score", t_8);
frame.set("loop.index", t_5 + 1);
frame.set("loop.index0", t_5);
frame.set("loop.revindex", t_6 - t_5);
frame.set("loop.revindex0", t_6 - t_5 - 1);
frame.set("loop.first", t_5 === 0);
frame.set("loop.last", t_5 === t_6 - 1);
frame.set("loop.length", t_6);
output += "\n            <li>Раунд ";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index"), env.opts.autoescape);
output += " <strong class=\"";
output += runtime.suppressValue((runtime.memberLookup((t_8),"loss")?"loss":""), env.opts.autoescape);
output += "\">";
output += runtime.suppressValue(runtime.memberLookup((t_8),"value"), env.opts.autoescape);
output += "</strong></li>\n          ";
;
}
}
frame = frame.pop();
output += "\n        </ol>\n      </details>\n    </li>\n  ";
;
}
}
frame = frame.pop();
output += "\n</ol>\n";
if(parentTemplate) {
parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);
} else {
cb(null, output);
}
;
} catch (e) {
  cb(runtime.handleError(e, lineno, colno));
}
}
return {
root: root
};

})();
})();
(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["round-cards.njk"] = (function() {
function root(env, context, frame, runtime, cb) {
var lineno = 0;
var colno = 0;
var output = "";
try {
var parentTemplate = null;
frame = frame.push();
var t_3 = runtime.contextOrFrameLookup(context, frame, "values");
if(t_3) {t_3 = runtime.fromIterator(t_3);
var t_2 = t_3.length;
for(var t_1=0; t_1 < t_3.length; t_1++) {
var t_4 = t_3[t_1];
frame.set("cards", t_4);
frame.set("loop.index", t_1 + 1);
frame.set("loop.index0", t_1);
frame.set("loop.revindex", t_2 - t_1);
frame.set("loop.revindex0", t_2 - t_1 - 1);
frame.set("loop.first", t_1 === 0);
frame.set("loop.last", t_1 === t_2 - 1);
frame.set("loop.length", t_2);
output += "\n  <label>\n    <span>Раунд ";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index"), env.opts.autoescape);
output += "</span>\n    <select name=\"round-";
output += runtime.suppressValue(runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index0"), env.opts.autoescape);
output += "\">\n      ";
frame = frame.push();
var t_7 = (lineno = 4, colno = 23, runtime.callWrap(runtime.contextOrFrameLookup(context, frame, "range"), "range", context, [1,11]));
if(t_7) {t_7 = runtime.fromIterator(t_7);
var t_6 = t_7.length;
for(var t_5=0; t_5 < t_7.length; t_5++) {
var t_8 = t_7[t_5];
frame.set("i", t_8);
frame.set("loop.index", t_5 + 1);
frame.set("loop.index0", t_5);
frame.set("loop.revindex", t_6 - t_5);
frame.set("loop.revindex0", t_6 - t_5 - 1);
frame.set("loop.first", t_5 === 0);
frame.set("loop.last", t_5 === t_6 - 1);
frame.set("loop.length", t_6);
output += "\n        <option value=\"";
output += runtime.suppressValue(t_8, env.opts.autoescape);
output += "\" ";
if(t_8 == t_4) {
output += "selected";
;
}
output += ">";
output += runtime.suppressValue(t_8, env.opts.autoescape);
output += "</option>\n      ";
;
}
}
frame = frame.pop();
output += "\n    </select>\n  </label>\n";
;
}
}
frame = frame.pop();
output += "\n";
if(parentTemplate) {
parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);
} else {
cb(null, output);
}
;
} catch (e) {
  cb(runtime.handleError(e, lineno, colno));
}
}
return {
root: root
};

})();
})();
(function() {(window.nunjucksPrecompiled = window.nunjucksPrecompiled || {})["round.njk"] = (function() {
function root(env, context, frame, runtime, cb) {
var lineno = 0;
var colno = 0;
var output = "";
try {
var parentTemplate = null;
output += "<div class=\"title-row\">\n  <h1>Раунд ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "round") + 1, env.opts.autoescape);
output += " <span>из ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "rounds"), env.opts.autoescape);
output += "</span>\n    <button id=\"round-switcher\" type=\"button\" aria-label=\"Выбрать раунд\" aria-controls=\"round-choice\" aria-haspopup=\"dialog\">\n      <svg aria-hidden=\"true\"><use href=\"#down\"/></svg>\n    </button>\n  </h1>\n  <div class=\"hand\">\n    <span class=\"cards\"><svg aria-hidden=\"true\"><use href=\"#cards\"/></svg>";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "cardsLabel"), env.opts.autoescape);
output += "</span>\n    ";
if(runtime.contextOrFrameLookup(context, frame, "leadName")) {
output += "<span class=\"lead\"><svg aria-hidden=\"true\"><use href=\"#flag\"/></svg>Ходит ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "leadName"), env.opts.autoescape);
output += "</span>";
;
}
output += "\n  </div>\n</div>\n<nav class=\"progress\" id=\"rounds\" aria-label=\"Перейти к раунду\">\n  ";
frame = frame.push();
var t_3 = (lineno = 12, colno = 19, runtime.callWrap(runtime.contextOrFrameLookup(context, frame, "range"), "range", context, [runtime.contextOrFrameLookup(context, frame, "rounds")]));
if(t_3) {t_3 = runtime.fromIterator(t_3);
var t_2 = t_3.length;
for(var t_1=0; t_1 < t_3.length; t_1++) {
var t_4 = t_3[t_1];
frame.set("n", t_4);
frame.set("loop.index", t_1 + 1);
frame.set("loop.index0", t_1);
frame.set("loop.revindex", t_2 - t_1);
frame.set("loop.revindex0", t_2 - t_1 - 1);
frame.set("loop.first", t_1 === 0);
frame.set("loop.last", t_1 === t_2 - 1);
frame.set("loop.length", t_2);
output += "\n    <button type=\"button\" aria-label=\"Раунд ";
output += runtime.suppressValue(t_4 + 1, env.opts.autoescape);
output += "\"\n      ";
if(t_4 == runtime.contextOrFrameLookup(context, frame, "round")) {
output += "aria-current=\"step\"";
;
}
output += ">";
output += runtime.suppressValue(t_4 + 1, env.opts.autoescape);
output += "</button>\n  ";
;
}
}
frame = frame.pop();
output += "\n</nav>\n";
if(runtime.contextOrFrameLookup(context, frame, "editing")) {
output += "\n  <p class=\"editing\">Правка раунда · счёт на конец раунда ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "round") + 1, env.opts.autoescape);
output += "</p>\n";
;
}
output += "\n\n<table class=\"sheet\">\n  <thead>\n    <tr>\n      <th scope=\"col\">Игрок</th>\n      <th scope=\"col\" data-column=\"bet\">Ставка</th>\n      <th scope=\"col\" data-column=\"take\">Взятки</th>\n      <th scope=\"col\">Бонус</th>\n      <th scope=\"col\">Итого";
if(runtime.contextOrFrameLookup(context, frame, "round") > 0) {
output += "<small>Раунд</small>";
;
}
output += "</th>\n    </tr>\n  </thead>\n  <tbody>\n    ";
frame = frame.push();
var t_7 = runtime.contextOrFrameLookup(context, frame, "players");
if(t_7) {t_7 = runtime.fromIterator(t_7);
var t_6 = t_7.length;
for(var t_5=0; t_5 < t_7.length; t_5++) {
var t_8 = t_7[t_5];
frame.set("name", t_8);
frame.set("loop.index", t_5 + 1);
frame.set("loop.index0", t_5);
frame.set("loop.revindex", t_6 - t_5);
frame.set("loop.revindex0", t_6 - t_5 - 1);
frame.set("loop.first", t_5 === 0);
frame.set("loop.last", t_5 === t_6 - 1);
frame.set("loop.length", t_6);
output += "\n      ";
var t_9;
t_9 = runtime.memberLookup((runtime.contextOrFrameLookup(context, frame, "loop")),"index0");
frame.set("i", t_9, true);
if(frame.topLevel) {
context.setVariable("i", t_9);
}
if(frame.topLevel) {
context.addExport("i", t_9);
}
output += "\n      <tr data-seat=\"";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "i"), env.opts.autoescape);
output += "\">\n        <th scope=\"row\">\n          <span class=\"player\">\n            <span class=\"emblem seat-";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "i"), env.opts.autoescape);
output += "\" aria-hidden=\"true\"><svg><use href=\"#seat-";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "i"), env.opts.autoescape);
output += "\"/></svg></span>\n            <span>";
output += runtime.suppressValue(t_8, env.opts.autoescape);
output += "</span>\n            <svg class=\"leader\" role=\"img\" aria-label=\"Лидер\" hidden><use href=\"#crown\"/></svg>\n          </span>\n        </th>\n        <td><button type=\"button\" data-entry=\"bet\" aria-haspopup=\"dialog\"></button></td>\n        <td><button type=\"button\" data-entry=\"take\" aria-haspopup=\"dialog\"></button></td>\n        <td><button type=\"button\" data-entry=\"bonuses\" aria-haspopup=\"dialog\"></button></td>\n        <td class=\"total\"><span></span><small></small></td>\n      </tr>\n    ";
;
}
}
frame = frame.pop();
output += "\n  </tbody>\n</table>\n<div class=\"status\">\n  <div class=\"tallies\" aria-live=\"polite\">\n    <div><span id=\"tally-label\"></span> <strong id=\"tally\"></strong></div>\n    <div><span>Сумма ставок</span> <strong id=\"bid-total\"></strong></div>\n  </div>\n  <button type=\"button\" id=\"discard-button\" aria-pressed=\"false\">\n    <svg aria-hidden=\"true\"><use href=\"#kraken\"/></svg><span></span>\n  </button>\n</div>\n<p id=\"feedback\" role=\"status\"></p>\n<aside id=\"ranking\">\n  <h2><svg aria-hidden=\"true\"><use href=\"#trophy\"/></svg>Счёт по раундам</h2>\n  <div id=\"ranking-content\"></div>\n</aside>\n<nav class=\"actions\" aria-label=\"Ход игры\">\n  ";
if(runtime.contextOrFrameLookup(context, frame, "round") > 0) {
output += "\n    <a class=\"secondary\" href=\"?round=";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "round"), env.opts.autoescape);
output += "\" aria-label=\"Назад к раунду ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "round"), env.opts.autoescape);
output += "\" title=\"Предыдущий раунд\">\n      <svg aria-hidden=\"true\"><use href=\"#back\"/></svg>\n      <span>Раунд ";
output += runtime.suppressValue(runtime.contextOrFrameLookup(context, frame, "round"), env.opts.autoescape);
output += "</span>\n    </a>\n  ";
;
}
output += "\n  <button class=\"primary\" id=\"next\" type=\"button\">\n    <span></span>\n    <svg aria-hidden=\"true\"><use href=\"#forward\"/></svg>\n  </button>\n</nav>\n<p id=\"saved\"><svg aria-hidden=\"true\"><use href=\"#check\"/></svg>Сохранено на этом устройстве</p>\n";
if(parentTemplate) {
parentTemplate.rootRenderFunc(env, context, frame, runtime, cb);
} else {
cb(null, output);
}
;
} catch (e) {
  cb(runtime.handleError(e, lineno, colno));
}
}
return {
root: root
};

})();
})();

