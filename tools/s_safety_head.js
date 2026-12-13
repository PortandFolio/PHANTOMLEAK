var EMAIL = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@(?:[a-z0-9-]+[.])+(?:quenhold-[a-z0-9-]+[.]workers[.]dev|(?:quenhold|quenhold-group|qh-custody|qh-vault|qh-trust)[.]internal)$/;
var BANNED_MAIL = /@(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|icloud|me|mac|proton|protonmail|pm|aol|gmx|zoho|fastmail|hey|msn|yandex|bluewin|libero|orange|free|laposte|web|t-online)[.]/i;
var BANNED_MAIL_EXTRA = /example[.](?:com|org|net)|[.]invalid$|[.]example$|[.]test$|[.]localhost$/i;
var PHONE_BY_COUNTRY = {
  US: /^[+]1[- ]?555[- ]?01[0-9]{2}$/,
  GB: /^[+]44[- ]?7700[- ]?900[0-9]{3}$/,
  CH: /^[+]41[- ]?70[- ]?000[- ]?[0-9]{4}$/,
  FR: /^[+]33[- ]?6[- ]?00[- ]?00[- ]?[0-9]{4}$/
};
var BANNED_KEY = /^(AKIA|ASIA|sk_live_|sk_test_|rk_live_|ghp_|github_pat_|xox[baprs]-|AIza)/;
