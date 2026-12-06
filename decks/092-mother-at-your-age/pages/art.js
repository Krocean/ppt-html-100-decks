/* Deck 092 art.js: 21 era-colored artworks (A01..A21) + handwritten year digits (0..9).
   Constraints: viewBox="0 0 400 300", <=40 primitives, <=1.8KB each, only 6 era vars
   (--sky, --l, --m, --k, --a, --b), no gradients/filters/masks, no faces.
   Only A03 has a small child back-view silhouette; only A13 has sign text "옥분네 반찬". */

var ART = (function () {
  var DIGITS = {
    '0': ['M 25 9 C 14 7, 7 18, 8 30 C 9 43, 16 49, 24 47 C 32 45, 35 33, 33 21 C 31 12, 26 8, 20 9'],
    '1': ['M 13 16 L 22 8 L 20 49'],
    '2': ['M 10 17 C 13 8, 28 7, 30 16 C 32 24, 18 35, 9 46 L 34 45'],
    '3': ['M 11 13 C 17 7, 30 8, 29 17 C 28 24, 21 26, 16 27 C 25 27, 33 32, 31 41 C 29 48, 17 50, 9 45'],
    '4': ['M 25 9 L 8 35 L 35 34', 'M 26 21 L 24 49'],
    '5': ['M 14 11 L 12 26 C 21 22, 32 26, 31 37 C 30 46, 19 49, 10 45', 'M 11 11 L 32 10'],
    '6': ['M 28 9 C 16 12, 9 25, 10 38 C 11 47, 21 50, 28 45 C 34 40, 32 30, 23 29 C 16 28, 11 33, 10 39'],
    '7': ['M 9 14 L 10 10 L 33 10 C 26 22, 20 35, 16 49'],
    '8': ['M 24 10 C 14 8, 10 16, 14 22 C 18 28, 32 31, 31 40 C 30 48, 16 50, 10 43 C 6 37, 13 30, 22 25 C 29 21, 32 13, 24 10 C 21 9, 18 9, 16 10'],
    '9': ['M 30 20 C 28 11, 18 8, 12 14 C 7 20, 11 29, 19 29 C 25 29, 29 24, 30 17 L 24 49']
  };

  function S(body) {
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + body + '</svg>';
  }

  var photos = {
    /* A01: 마루 끝과 댓돌, 그 위의 고무신 한 켤레 (1~4세) */
    A01: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="180" width="400" height="120" fill="var(--b)"/>' +
      '<rect y="20" width="400" height="72" fill="var(--l)"/>' +
      '<g stroke="var(--k)" stroke-width="2.5">' +
      '<rect x="28" y="20" width="18" height="130" fill="var(--m)"/>' +
      '<rect x="354" y="20" width="18" height="130" fill="var(--m)"/>' +
      '<rect y="92" width="400" height="58" fill="var(--m)"/>' +
      '<path d="M0 112H400M0 132H400" stroke-width="1.5"/>' +
      '<rect y="150" width="400" height="32" fill="var(--k)"/>' +
      '<polygon points="74,174 326,174 342,202 58,202" fill="var(--l)"/>' +
      '<rect x="58" y="202" width="284" height="54" rx="2" fill="var(--m)"/>' +
      '<path d="M110 198C108 176 146 172 178 180C188 183 190 194 182 200C160 206 116 206 110 198Z" fill="var(--sky)"/>' +
      '<path d="M214 194C216 174 256 168 286 180C294 184 294 196 284 201C258 208 218 204 214 194Z" fill="var(--sky)"/>' +
      '</g>' +
      '<path d="M124 186C136 182 162 183 172 188C162 194 134 195 124 186ZM228 184C242 180 268 182 278 188C266 194 238 194 228 184Z" fill="var(--k)"/>' +
      '<path d="M94 224H152M238 236H306" stroke="var(--l)" stroke-width="2"/>' +
      '<ellipse cx="148" cy="205" rx="34" ry="4" fill="var(--a)"/>' +
      '<ellipse cx="254" cy="205" rx="34" ry="4" fill="var(--a)"/>'
    ),

    /* A02: 우물과 두레박 (5~6세) */
    A02: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<path d="M0 176Q110 144 210 166T400 156V300H0Z" fill="var(--b)"/>' +
      '<rect y="206" width="400" height="94" fill="var(--m)"/>' +
      '<path d="M104 54H118V202H104ZM282 54H296V202H282Z" fill="var(--k)"/>' +
      '<g stroke="var(--k)" stroke-width="3">' +
      '<polygon points="78,56 200,24 322,56" fill="var(--a)"/>' +
      '<rect x="92" y="54" width="216" height="12" fill="var(--m)"/>' +
      '<circle cx="200" cy="84" r="14" fill="var(--l)"/>' +
      '<path d="M200 66V120M174 128Q200 106 226 128" fill="none"/>' +
      '<polygon points="172,126 228,126 220,174 180,174" fill="var(--a)"/>' +
      '<path d="M175 142H225M178 160H222" stroke-width="2.5"/>' +
      '<ellipse cx="200" cy="196" rx="108" ry="28" fill="var(--l)"/>' +
      '<ellipse cx="200" cy="196" rx="84" ry="18" fill="var(--k)"/>' +
      '<path d="M92 196V262C92 282 308 282 308 262V196C308 214 92 214 92 196Z" fill="var(--l)"/>' +
      '<path d="M94 232C140 246 260 246 306 232M146 210V238M200 214V242M254 210V238M172 242V274M228 242V274" fill="none" stroke-width="2"/>' +
      '</g>' +
      '<circle cx="152" cy="176" r="4" fill="var(--sky)"/>' +
      '<circle cx="248" cy="172" r="5" fill="var(--sky)"/>' +
      '<circle cx="262" cy="184" r="3.5" fill="var(--sky)"/>'
    ),

    /* A03: 고갯길. 책보를 허리에 묶은 아이의 작은 뒷모습 하나 (7~9세) */
    A03: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<circle cx="318" cy="64" r="24" fill="var(--l)"/>' +
      '<path d="M0 178 Q88 128 186 156 T400 144 L400 300 L0 300 Z" fill="var(--b)"/>' +
      '<path d="M0 198 Q125 148 242 182 T400 172 L400 300 L0 300 Z" fill="var(--m)"/>' +
      '<path d="M96 300 C138 250 174 224 196 198 C210 182 222 172 234 166 L246 168 C236 178 232 194 248 224 C264 252 288 278 308 300 Z" fill="var(--l)"/>' +
      '<path d="M126 300 C162 254 190 226 208 200 C218 186 226 176 238 168" fill="none" stroke="var(--m)" stroke-width="2" stroke-dasharray="6 7"/>' +
      '<path d="M44 186 L56 146 L68 186 Z" fill="var(--k)"/>' +
      '<path d="M68 190 L78 158 L88 190 Z" fill="var(--k)"/>' +
      '<path d="M322 178 L334 134 L346 178 Z" fill="var(--k)"/>' +
      '<path d="M348 182 L358 148 L368 182 Z" fill="var(--k)"/>' +
      '<ellipse cx="204" cy="240" rx="18" ry="5" fill="var(--k)"/>' +
      '<circle cx="204" cy="176" r="10" fill="var(--k)"/>' +
      '<path d="M196 174 Q204 168 212 174" fill="none" stroke="var(--l)" stroke-width="1.5"/>' +
      '<path d="M192 188 L216 188 L220 222 L188 222 Z" fill="var(--k)"/>' +
      '<path d="M196 222 L194 239 M212 222 L215 239" stroke="var(--k)" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="187" y="198" width="34" height="19" rx="4" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<path d="M188 202 L220 202 M194 199 L204 208 L214 199" fill="none" stroke="var(--l)" stroke-width="2"/>' +
      '<path d="M198 207 L193 215 M210 207 L215 215" stroke="var(--l)" stroke-width="2" stroke-linecap="round"/>'
    ),

    /* A04: 교실 난로와 그 위에 쌓인 양은 도시락 (10~12세) */
    A04: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect x="26" y="26" width="96" height="132" fill="var(--l)" stroke="var(--m)" stroke-width="3"/>' +
      '<path d="M74 26V158M26 92H122" stroke="var(--m)" stroke-width="3"/>' +
      '<rect y="224" width="400" height="76" fill="var(--m)"/>' +
      '<rect x="252" y="0" width="28" height="122" fill="var(--k)"/>' +
      '<g stroke="var(--k)" stroke-width="2.5">' +
      '<line x1="0" y1="224" x2="400" y2="224"/>' +
      '<rect x="246" y="42" width="40" height="8" rx="2" fill="var(--m)"/>' +
      '<ellipse cx="204" cy="264" rx="108" ry="16" fill="var(--b)"/>' +
      '<path d="M144 236L132 264M264 236L276 264" stroke-width="8" stroke-linecap="round"/>' +
      '<rect x="132" y="122" width="144" height="118" rx="6" fill="var(--k)"/>' +
      '<rect x="122" y="114" width="164" height="14" rx="3" fill="var(--m)"/>' +
      '<rect x="150" y="94" width="96" height="20" rx="3" fill="var(--l)"/>' +
      '<rect x="156" y="74" width="92" height="20" rx="3" fill="var(--l)"/>' +
      '<rect x="148" y="54" width="94" height="20" rx="3" fill="var(--l)"/>' +
      '<rect x="158" y="34" width="84" height="20" rx="3" fill="var(--l)"/>' +
      '</g>' +
      '<rect x="160" y="148" width="88" height="60" rx="4" fill="var(--b)" stroke="var(--l)" stroke-width="2"/>' +
      '<rect x="172" y="160" width="64" height="36" rx="2" fill="var(--a)"/>' +
      '<path d="M188 160V196M204 160V196M220 160V196" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M150 101H246M156 81H248M148 61H242M158 41H242" stroke="var(--m)" stroke-width="2"/>' +
      '<path d="M174 28Q168 18 176 10M204 26Q210 16 202 8M228 28Q222 18 230 12" fill="none" stroke="var(--l)" stroke-width="2.5" stroke-linecap="round"/>'
    ),

    /* A05: 밭고랑과 호미 (13~15세) */
    A05: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<path d="M0 106 Q110 72 220 96 T400 84 L400 140 L0 140 Z" fill="var(--b)"/>' +
      '<rect y="114" width="400" height="186" fill="var(--m)"/>' +
      '<path d="M0 132 L400 132 L400 154 L0 154 Z" fill="var(--l)"/>' +
      '<path d="M0 168 L400 168 L400 198 L0 198 Z" fill="var(--b)"/>' +
      '<path d="M0 218 L400 218 L400 256 L0 256 Z" fill="var(--l)"/>' +
      '<line x1="140" y1="114" x2="20" y2="300" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="200" y1="114" x2="144" y2="300" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="260" y1="114" x2="276" y2="300" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="316" y1="114" x2="394" y2="300" stroke="var(--k)" stroke-width="2.5"/>' +
      '<circle cx="96" cy="166" r="8" fill="var(--b)" stroke="var(--k)" stroke-width="1.5"/>' +
      '<circle cx="176" cy="162" r="8" fill="var(--b)" stroke="var(--k)" stroke-width="1.5"/>' +
      '<circle cx="294" cy="164" r="9" fill="var(--b)" stroke="var(--k)" stroke-width="1.5"/>' +
      '<circle cx="72" cy="222" r="10" fill="var(--b)" stroke="var(--k)" stroke-width="1.5"/>' +
      '<circle cx="330" cy="224" r="10" fill="var(--b)" stroke="var(--k)" stroke-width="1.5"/>' +
      '<ellipse cx="206" cy="252" rx="76" ry="14" fill="var(--k)"/>' +
      '<path d="M214 148 L314 78 C322 72 332 82 324 90 L226 164 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M214 148 C198 160 196 176 202 186 L216 176 C214 168 218 162 226 156 Z" fill="var(--k)"/>' +
      '<path d="M204 176 C162 174 114 206 96 248 C144 256 196 242 228 212 C234 204 224 184 204 176 Z" fill="var(--k)" stroke="var(--l)" stroke-width="2"/>' +
      '<path d="M126 238 C156 234 186 220 206 200" fill="none" stroke="var(--l)" stroke-width="3" stroke-linecap="round"/>'
    ),

    /* A06: 정류장 팻말과 보따리 하나 (16세) */
    A06: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<path d="M0 194 Q130 174 260 186 T400 180 L400 226 L0 226 Z" fill="var(--b)"/>' +
      '<rect y="220" width="400" height="80" fill="var(--m)"/>' +
      '<line x1="0" y1="220" x2="400" y2="220" stroke="var(--k)" stroke-width="3"/>' +
      '<line x1="0" y1="264" x2="400" y2="264" stroke="var(--l)" stroke-width="2" stroke-dasharray="18 14"/>' +
      '<rect x="130" y="96" width="12" height="162" fill="var(--k)"/>' +
      '<rect x="116" y="250" width="40" height="12" rx="2" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<circle cx="136" cy="74" r="38" fill="var(--a)" stroke="var(--k)" stroke-width="3.5"/>' +
      '<circle cx="136" cy="74" r="28" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="118" y="62" width="36" height="22" rx="4" fill="var(--k)"/>' +
      '<rect x="122" y="66" width="12" height="9" fill="var(--l)"/>' +
      '<rect x="138" y="66" width="12" height="9" fill="var(--l)"/>' +
      '<circle cx="126" cy="85" r="3.5" fill="var(--a)"/>' +
      '<circle cx="146" cy="85" r="3.5" fill="var(--a)"/>' +
      '<ellipse cx="256" cy="258" rx="68" ry="12" fill="var(--k)"/>' +
      '<path d="M236 164 C216 146 218 134 238 144 L254 162 L274 142 C292 134 296 148 274 166 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M190 240 C186 198 214 164 256 164 C298 164 326 198 320 240 C316 258 292 262 256 262 C220 262 194 258 190 240 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M214 186 Q256 206 298 186 M204 226 Q256 244 308 226" fill="none" stroke="var(--l)" stroke-width="2.5"/>' +
      '<circle cx="256" cy="166" r="9" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>'
    ),

    /* A07: 재봉틀 (17~20, 28세) */
    A07: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="220" width="400" height="80" fill="var(--m)"/>' +
      '<line x1="0" y1="220" x2="400" y2="220" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="44" y="212" width="312" height="24" rx="4" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M68 206 L176 206 L190 226 L56 226 Z" fill="var(--b)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="76" y1="214" x2="168" y2="214" stroke="var(--l)" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<path d="M84 212 L84 196 L284 196 L284 114 L138 114 L138 164 L104 164 L104 82 C104 68 118 62 138 62 L308 62 C328 62 336 74 336 94 L336 212 Z" fill="var(--k)"/>' +
      '<rect x="114" y="164" width="12" height="22" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<line x1="120" y1="186" x2="120" y2="206" stroke="var(--l)" stroke-width="2.5"/>' +
      '<rect x="268" y="34" width="18" height="28" rx="2" fill="var(--a)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="277" y1="28" x2="277" y2="62" stroke="var(--k)" stroke-width="2.5"/>' +
      '<path d="M268 44 L196 44 L120 76 L120 164" fill="none" stroke="var(--a)" stroke-width="2"/>' +
      '<circle cx="338" cy="112" r="32" fill="var(--l)" stroke="var(--k)" stroke-width="5"/>' +
      '<circle cx="338" cy="112" r="10" fill="var(--k)"/>' +
      '<line x1="338" y1="80" x2="338" y2="144" stroke="var(--k)" stroke-width="4"/>' +
      '<line x1="306" y1="112" x2="370" y2="112" stroke="var(--k)" stroke-width="4"/>' +
      '<path d="M168 88 L272 88 M298 140 L298 184" stroke="var(--a)" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="300" cy="176" r="7" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>'
    ),

    /* A08: 창가의 책상, 전등, 편지지 (21~22세) */
    A08: S(
      '<rect width="400" height="300" fill="var(--b)"/>' +
      '<rect x="158" y="22" width="196" height="148" fill="var(--k)" stroke="var(--l)" stroke-width="6"/>' +
      '<line x1="256" y1="22" x2="256" y2="170" stroke="var(--l)" stroke-width="5"/>' +
      '<line x1="158" y1="96" x2="354" y2="96" stroke="var(--l)" stroke-width="5"/>' +
      '<circle cx="308" cy="56" r="14" fill="var(--l)"/>' +
      '<circle cx="315" cy="52" r="12" fill="var(--k)"/>' +
      '<circle cx="196" cy="54" r="2.5" fill="var(--l)"/>' +
      '<circle cx="222" cy="44" r="2" fill="var(--l)"/>' +
      '<polygon points="108,118 228,196 30,196" fill="var(--sky)"/>' +
      '<rect x="0" y="192" width="400" height="108" fill="var(--m)"/>' +
      '<line x1="0" y1="192" x2="400" y2="192" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="42" y="182" width="60" height="14" rx="4" fill="var(--k)"/>' +
      '<path d="M68 182 L58 106 L104 92" fill="none" stroke="var(--k)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M84 114 L106 82 L134 114 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<circle cx="109" cy="115" r="7" fill="var(--l)"/>' +
      '<polygon points="122,208 232,208 242,272 112,272" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="134" y1="224" x2="220" y2="224" stroke="var(--m)" stroke-width="2"/>' +
      '<line x1="132" y1="238" x2="222" y2="238" stroke="var(--m)" stroke-width="2"/>' +
      '<line x1="130" y1="252" x2="198" y2="252" stroke="var(--m)" stroke-width="2"/>' +
      '<line x1="208" y1="262" x2="262" y2="220" stroke="var(--a)" stroke-width="5" stroke-linecap="round"/>' +
      '<polygon points="274,206 368,206 376,262 268,262" fill="var(--sky)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="322" y1="206" x2="322" y2="262" stroke="var(--k)" stroke-width="2"/>'
    ),

    /* A09: 사진관의 휘장 앞에 놓인 의자 둘(사람 없음) (23세) */
    A09: S(
      '<rect width="400" height="300" fill="var(--b)"/>' +
      '<path d="M24 0H68V220H24ZM108 0H152V220H108ZM248 0H292V220H248ZM332 0H376V220H332Z" fill="var(--m)"/>' +
      '<path d="M0 0H400V44Q334 68 268 44Q200 72 132 44Q66 68 0 44Z" fill="var(--a)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect y="216" width="400" height="84" fill="var(--l)"/>' +
      '<line x1="0" y1="216" x2="400" y2="216" stroke="var(--k)" stroke-width="3"/>' +
      '<line x1="0" y1="254" x2="400" y2="254" stroke="var(--m)" stroke-width="1.5"/>' +
      '<ellipse cx="144" cy="268" rx="46" ry="8" fill="var(--m)"/>' +
      '<ellipse cx="256" cy="268" rx="46" ry="8" fill="var(--m)"/>' +
      '<g stroke="var(--k)" fill="none">' +
      '<rect x="104" y="96" width="80" height="90" rx="16" stroke-width="6"/>' +
      '<rect x="216" y="96" width="80" height="90" rx="16" stroke-width="6"/>' +
      '<path d="M128 100V184M144 100V184M160 100V184M240 100V184M256 100V184M272 100V184M106 238H182M218 238H294" stroke-width="3.5"/>' +
      '<path d="M108 202L104 266M180 202L184 266M220 202L216 266M292 202L296 266" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="98" y="182" width="92" height="20" rx="4" fill="var(--a)" stroke-width="3"/>' +
      '<rect x="210" y="182" width="92" height="20" rx="4" fill="var(--a)" stroke-width="3"/>' +
      '</g>'
    ),

    /* A10: 셋방 부엌의 연탄 아궁이와 양은 솥 (24~27세) */
    A10: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="160" width="400" height="140" fill="var(--m)"/>' +
      '<line x1="0" y1="160" x2="400" y2="160" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="52" y="150" width="212" height="132" rx="4" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="96" y="188" width="124" height="78" rx="6" fill="var(--k)"/>' +
      '<rect x="112" y="198" width="92" height="58" rx="4" fill="var(--b)"/>' +
      '<circle cx="136" cy="214" r="5" fill="var(--a)"/>' +
      '<circle cx="158" cy="214" r="5" fill="var(--a)"/>' +
      '<circle cx="180" cy="214" r="5" fill="var(--a)"/>' +
      '<circle cx="136" cy="236" r="5" fill="var(--a)"/>' +
      '<circle cx="158" cy="236" r="5" fill="var(--a)"/>' +
      '<circle cx="180" cy="236" r="5" fill="var(--a)"/>' +
      '<path d="M98 112 L218 112 L212 152 C210 162 106 162 104 152 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M90 112 Q158 76 226 112 Z" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<circle cx="158" cy="88" r="8" fill="var(--k)"/>' +
      '<path d="M96 122 C82 122 82 138 98 138 M220 122 C234 122 234 138 218 138" fill="none" stroke="var(--k)" stroke-width="4"/>' +
      '<path d="M132 72 Q124 54 136 38 M160 66 Q168 48 156 32 M186 72 Q178 54 190 40" fill="none" stroke="var(--l)" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="292" y="198" width="66" height="74" rx="4" fill="var(--k)"/>' +
      '<ellipse cx="325" cy="198" rx="33" ry="12" fill="var(--b)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<circle cx="315" cy="196" r="3" fill="var(--k)"/>' +
      '<circle cx="325" cy="194" r="3" fill="var(--k)"/>' +
      '<circle cx="335" cy="196" r="3" fill="var(--k)"/>' +
      '<circle cx="320" cy="202" r="3" fill="var(--k)"/>' +
      '<circle cx="330" cy="202" r="3" fill="var(--k)"/>'
    ),

    /* A11: 대문과 세발자전거 (29~31세) */
    A11: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="54" width="400" height="172" fill="var(--l)"/>' +
      '<rect y="224" width="400" height="76" fill="var(--m)"/>' +
      '<g stroke="var(--k)" stroke-width="3">' +
      '<path d="M0 54H400M0 224H400"/>' +
      '<rect x="92" y="42" width="216" height="182" fill="var(--b)"/>' +
      '<line x1="200" y1="42" x2="200" y2="224"/>' +
      '<rect x="108" y="60" width="76" height="68" fill="var(--sky)" stroke-width="2.5"/>' +
      '<rect x="216" y="60" width="76" height="68" fill="var(--sky)" stroke-width="2.5"/>' +
      '<path d="M134 60V128M160 60V128M242 60V128M268 60V128" stroke-width="2.5"/>' +
      '</g>' +
      '<circle cx="188" cy="162" r="5" fill="var(--a)"/>' +
      '<circle cx="212" cy="162" r="5" fill="var(--a)"/>' +
      '<ellipse cx="204" cy="268" rx="84" ry="10" fill="var(--k)"/>' +
      '<g fill="var(--l)" stroke="var(--k)" stroke-width="6">' +
      '<circle cx="144" cy="236" r="30"/>' +
      '<circle cx="256" cy="244" r="22"/>' +
      '<circle cx="276" cy="240" r="18" stroke-width="4"/>' +
      '</g>' +
      '<circle cx="144" cy="236" r="8" fill="var(--a)"/>' +
      '<path d="M144 236L158 158M158 182L222 198L256 244M218 198L224 176" fill="none" stroke="var(--a)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M132 154H182" stroke="var(--k)" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="226" cy="172" rx="20" ry="7" fill="var(--k)"/>'
    ),

    /* A12: 새벽 시장의 좌판: 함지박 셋과 알전구 (32~35세) */
    A12: S(
      '<rect width="400" height="300" fill="var(--k)"/>' +
      '<polygon points="200,72 372,220 28,220" fill="var(--b)"/>' +
      '<path d="M200 0V48M168 68H152M232 68H248M176 90L164 100M224 90L236 100" stroke="var(--l)" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="192" y="42" width="16" height="12" fill="var(--m)"/>' +
      '<circle cx="200" cy="68" r="18" fill="var(--l)"/>' +
      '<circle cx="200" cy="68" r="9" fill="var(--a)"/>' +
      '<g stroke="var(--k)" stroke-width="2.5">' +
      '<rect x="24" y="216" width="352" height="24" fill="var(--m)"/>' +
      '<rect x="50" y="240" width="22" height="60" fill="var(--m)"/>' +
      '<rect x="328" y="240" width="22" height="60" fill="var(--m)"/>' +
      '<path d="M56 172Q88 136 122 172Z" fill="var(--b)"/>' +
      '<polygon points="40,170 138,170 124,216 54,216" fill="var(--a)"/>' +
      '<ellipse cx="89" cy="170" rx="49" ry="9" fill="var(--l)"/>' +
      '<path d="M164 170Q200 128 236 170Z" fill="var(--a)"/>' +
      '<polygon points="148,170 252,170 238,216 162,216" fill="var(--l)"/>' +
      '<ellipse cx="200" cy="170" rx="52" ry="9" fill="var(--sky)"/>' +
      '<path d="M278 172Q312 138 344 172Z" fill="var(--l)"/>' +
      '<polygon points="262,170 360,170 346,216 276,216" fill="var(--a)"/>' +
      '<ellipse cx="311" cy="170" rx="49" ry="9" fill="var(--l)"/>' +
      '</g>'
    ),

    /* A13: 가게 간판. 글자 "옥분네 반찬" (36~39세) */
    A13: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="180" width="400" height="120" fill="var(--m)"/>' +
      '<line x1="100" y1="24" x2="100" y2="74" stroke="var(--k)" stroke-width="5"/>' +
      '<line x1="300" y1="24" x2="300" y2="74" stroke="var(--k)" stroke-width="5"/>' +
      '<rect x="38" y="68" width="324" height="132" rx="6" fill="var(--b)" stroke="var(--k)" stroke-width="4"/>' +
      '<rect x="50" y="80" width="300" height="108" rx="3" fill="var(--l)" stroke="var(--a)" stroke-width="3.5"/>' +
      '<path d="M180 100 L220 100 C216 112 184 112 180 100 Z" fill="var(--a)"/>' +
      '<text x="200" y="156" text-anchor="middle" fill="var(--k)" font-family="Noto Serif KR, Malgun Gothic, sans-serif" font-weight="600" font-size="42" letter-spacing="2">옥분네 반찬</text>' +
      '<rect x="20" y="218" width="60" height="44" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="80" y="218" width="60" height="44" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="140" y="218" width="60" height="44" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="200" y="218" width="60" height="44" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="260" y="218" width="60" height="44" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="320" y="218" width="60" height="44" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="20" y="262" width="360" height="38" fill="var(--k)"/>'
    ),

    /* A14: 어두운 새벽 거리에 불 켜진 가게 유리문 (40~43세) */
    A14: S(
      '<rect width="400" height="300" fill="var(--k)"/>' +
      '<rect x="0" y="48" width="110" height="196" fill="var(--b)"/>' +
      '<rect x="290" y="48" width="110" height="196" fill="var(--b)"/>' +
      '<rect y="240" width="400" height="60" fill="var(--m)"/>' +
      '<polygon points="116,240 284,240 340,300 60,300" fill="var(--l)"/>' +
      '<rect x="110" y="42" width="180" height="200" fill="var(--m)" stroke="var(--k)" stroke-width="4"/>' +
      '<rect x="122" y="54" width="156" height="26" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<rect x="122" y="88" width="74" height="148" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="204" y="88" width="74" height="148" fill="var(--sky)" stroke="var(--k)" stroke-width="3"/>' +
      '<line x1="122" y1="162" x2="196" y2="162" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="204" y1="162" x2="278" y2="162" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect x="186" y="148" width="5" height="28" rx="2" fill="var(--a)"/>' +
      '<rect x="132" y="176" width="52" height="18" fill="var(--m)"/>' +
      '<rect x="216" y="176" width="50" height="18" fill="var(--a)"/>' +
      '<circle cx="48" cy="24" r="3" fill="var(--l)"/>' +
      '<circle cx="348" cy="28" r="3" fill="var(--l)"/>'
    ),

    /* A15: 반찬 진열대: 네모난 스테인리스 통이 줄지어 있다 (44~49세) */
    A15: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="20" width="400" height="96" fill="var(--l)"/>' +
      '<path d="M0 68H400M80 20V116M160 20V116M240 20V116M320 20V116" stroke="var(--m)" stroke-width="1.5"/>' +
      '<rect x="24" y="96" width="352" height="178" rx="4" fill="var(--m)" stroke="var(--k)" stroke-width="3"/>' +
      '<polygon points="34,106 366,106 376,220 24,220" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<g fill="var(--sky)" stroke="var(--k)" stroke-width="2.5">' +
      '<rect x="44" y="116" width="72" height="44" rx="2"/><rect x="124" y="116" width="72" height="44" rx="2"/>' +
      '<rect x="204" y="116" width="72" height="44" rx="2"/><rect x="284" y="116" width="72" height="44" rx="2"/>' +
      '<rect x="38" y="168" width="78" height="46" rx="2"/><rect x="122" y="168" width="76" height="46" rx="2"/>' +
      '<rect x="204" y="168" width="76" height="46" rx="2"/><rect x="286" y="168" width="76" height="46" rx="2"/>' +
      '</g>' +
      '<path d="M49 122H111V154H49ZM289 122H351V154H289ZM128 174H192V208H128Z" fill="var(--a)"/>' +
      '<path d="M129 122H191V154H129ZM44 174H110V208H44ZM210 174H274V208H210Z" fill="var(--b)"/>' +
      '<path d="M209 122H271V154H209ZM292 174H356V208H292Z" fill="var(--m)"/>' +
      '<path d="M58 148L96 132M138 196L180 182M224 146L264 132M302 194L344 182" stroke="var(--l)" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="24" y="220" width="352" height="54" fill="var(--k)"/>' +
      '<rect x="36" y="232" width="328" height="30" fill="var(--m)"/>' +
      '<line x1="28" y1="102" x2="372" y2="102" stroke="var(--sky)" stroke-width="3"/>' +
      '<line x1="200" y1="220" x2="200" y2="274" stroke="var(--k)" stroke-width="3"/>'
    ),

    /* A16: 꽃다발이 놓인 의자 (50~54세) */
    A16: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="216" width="400" height="84" fill="var(--l)"/>' +
      '<line x1="0" y1="216" x2="400" y2="216" stroke="var(--m)" stroke-width="3"/>' +
      '<ellipse cx="204" cy="272" rx="74" ry="10" fill="var(--m)"/>' +
      '<rect x="134" y="48" width="12" height="222" rx="3" fill="var(--m)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect x="254" y="48" width="12" height="222" rx="3" fill="var(--m)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect x="144" y="64" width="112" height="20" rx="2" fill="var(--m)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect x="144" y="100" width="112" height="20" rx="2" fill="var(--m)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<rect x="122" y="176" width="156" height="20" rx="4" fill="var(--m)" stroke="var(--k)" stroke-width="3"/>' +
      '<line x1="146" y1="234" x2="254" y2="234" stroke="var(--k)" stroke-width="4"/>' +
      '<polygon points="154,172 222,124 270,152 248,176" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="196" y1="148" x2="234" y2="168" stroke="var(--b)" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="174" cy="146" r="16" fill="var(--b)"/>' +
      '<circle cx="202" cy="126" r="16" fill="var(--b)"/>' +
      '<circle cx="164" cy="134" r="14" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<circle cx="190" cy="138" r="15" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<circle cx="182" cy="116" r="14" fill="var(--l)" stroke="var(--k)" stroke-width="2"/>' +
      '<circle cx="208" cy="118" r="12" fill="var(--a)" stroke="var(--k)" stroke-width="2"/>' +
      '<circle cx="164" cy="134" r="4" fill="var(--l)"/>' +
      '<circle cx="190" cy="138" r="4" fill="var(--l)"/>' +
      '<circle cx="182" cy="116" r="4" fill="var(--a)"/>'
    ),

    /* A17: 유모차 (55~59세) */
    A17: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<path d="M0 198 Q96 174 198 192 T400 184 L400 226 L0 226 Z" fill="var(--b)"/>' +
      '<rect y="220" width="400" height="80" fill="var(--l)"/>' +
      '<line x1="0" y1="220" x2="400" y2="220" stroke="var(--m)" stroke-width="3"/>' +
      '<ellipse cx="200" cy="264" rx="92" ry="9" fill="var(--m)"/>' +
      '<path d="M124 146 C124 84 184 68 214 96 L214 146 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<line x1="168" y1="86" x2="184" y2="146" stroke="var(--k)" stroke-width="2"/>' +
      '<path d="M124 146 L278 146 L264 194 L144 194 Z" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="148" y="156" width="108" height="24" rx="6" fill="var(--a)"/>' +
      '<path d="M124 146 L94 94 L72 94" fill="none" stroke="var(--k)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line x1="154" y1="194" x2="254" y2="246" stroke="var(--k)" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="252" y1="194" x2="152" y2="246" stroke="var(--k)" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="152" y1="246" x2="254" y2="246" stroke="var(--k)" stroke-width="4"/>' +
      '<circle cx="150" cy="248" r="22" fill="var(--l)" stroke="var(--k)" stroke-width="6"/>' +
      '<circle cx="150" cy="248" r="6" fill="var(--a)"/>' +
      '<circle cx="256" cy="248" r="22" fill="var(--l)" stroke="var(--k)" stroke-width="6"/>' +
      '<circle cx="256" cy="248" r="6" fill="var(--a)"/>'
    ),

    /* A18: 내린 셔터와 그 앞에 걸어 둔 앞치마 (60~61세) */
    A18: S(
      '<rect width="400" height="300" fill="var(--b)"/>' +
      '<rect x="34" y="24" width="332" height="224" fill="var(--l)" stroke="var(--k)" stroke-width="4"/>' +
      '<rect x="36" y="48" width="328" height="22" fill="var(--m)"/>' +
      '<rect x="36" y="92" width="328" height="22" fill="var(--m)"/>' +
      '<rect x="36" y="136" width="328" height="22" fill="var(--m)"/>' +
      '<rect x="36" y="180" width="328" height="22" fill="var(--m)"/>' +
      '<rect x="34" y="226" width="332" height="22" fill="var(--k)"/>' +
      '<rect x="172" y="232" width="56" height="8" rx="3" fill="var(--l)"/>' +
      '<rect y="248" width="400" height="52" fill="var(--m)"/>' +
      '<circle cx="200" cy="60" r="6" fill="var(--k)"/>' +
      '<path d="M174 102 C174 62 226 62 226 102" fill="none" stroke="var(--a)" stroke-width="5"/>' +
      '<path d="M168 100 L232 100 L236 144 L256 154 L250 232 L150 232 L144 154 L164 144 Z" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M144 154 C122 162 120 184 134 196 M256 154 C278 162 280 184 266 196" fill="none" stroke="var(--a)" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="172" y="164" width="56" height="40" rx="4" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<line x1="200" y1="164" x2="200" y2="204" stroke="var(--k)" stroke-width="2"/>'
    ),

    /* A19: 텃밭 이랑, 장화, 물뿌리개 (62~66세) */
    A19: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<rect y="128" width="400" height="172" fill="var(--m)"/>' +
      '<path d="M0 150 Q200 138 400 150 L400 176 Q200 164 0 176 Z" fill="var(--l)"/>' +
      '<path d="M0 198 Q200 186 400 198 L400 228 Q200 216 0 228 Z" fill="var(--l)"/>' +
      '<circle cx="52" cy="144" r="14" fill="var(--b)"/>' +
      '<circle cx="96" cy="142" r="14" fill="var(--b)"/>' +
      '<circle cx="304" cy="142" r="14" fill="var(--b)"/>' +
      '<circle cx="348" cy="144" r="14" fill="var(--b)"/>' +
      '<circle cx="56" cy="190" r="16" fill="var(--b)"/>' +
      '<circle cx="344" cy="190" r="16" fill="var(--b)"/>' +
      '<ellipse cx="148" cy="264" rx="56" ry="9" fill="var(--k)"/>' +
      '<ellipse cx="268" cy="264" rx="64" ry="9" fill="var(--k)"/>' +
      '<path d="M106 146 L142 146 L142 238 L166 244 C174 246 174 260 162 260 L106 260 Z" fill="var(--b)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M138 156 L172 156 L172 240 L196 246 C204 248 204 262 192 262 L138 262 Z" fill="var(--k)" stroke="var(--l)" stroke-width="2"/>' +
      '<rect x="106" y="252" width="64" height="8" rx="2" fill="var(--l)"/>' +
      '<rect x="138" y="254" width="62" height="8" rx="2" fill="var(--l)"/>' +
      '<path d="M294 176 C332 172 332 238 294 234" fill="none" stroke="var(--k)" stroke-width="6"/>' +
      '<path d="M232 168 C236 140 288 140 292 168" fill="none" stroke="var(--k)" stroke-width="5"/>' +
      '<rect x="226" y="168" width="72" height="88" rx="6" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<polygon points="226,226 176,174 184,166 226,204" fill="var(--a)" stroke="var(--k)" stroke-width="3"/>' +
      '<ellipse cx="176" cy="166" rx="14" ry="8" transform="rotate(-40 176 166)" fill="var(--l)" stroke="var(--k)" stroke-width="2.5"/>'
    ),

    /* A20: 식탁 위의 휴대전화와 찻잔 (67~69세) */
    A20: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<polygon points="0,124 400,124 400,300 0,300" fill="var(--m)"/>' +
      '<line x1="0" y1="124" x2="400" y2="124" stroke="var(--k)" stroke-width="3"/>' +
      '<rect x="64" y="64" width="112" height="186" rx="16" fill="var(--k)"/>' +
      '<rect x="74" y="80" width="92" height="148" rx="4" fill="var(--sky)"/>' +
      '<rect x="82" y="90" width="76" height="82" rx="4" fill="var(--l)" stroke="var(--m)" stroke-width="2"/>' +
      '<rect x="122" y="136" width="30" height="30" rx="3" fill="var(--b)"/>' +
      '<circle cx="102" cy="202" r="12" fill="var(--b)"/>' +
      '<circle cx="138" cy="202" r="12" fill="var(--a)"/>' +
      '<line x1="108" y1="72" x2="132" y2="72" stroke="var(--m)" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="286" cy="242" rx="74" ry="18" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<path d="M236 168 L336 168 L328 228 C324 244 248 244 244 228 Z" fill="var(--l)" stroke="var(--k)" stroke-width="3"/>' +
      '<ellipse cx="286" cy="168" rx="50" ry="12" fill="var(--b)" stroke="var(--k)" stroke-width="2.5"/>' +
      '<path d="M334 182 C360 182 360 218 330 218" fill="none" stroke="var(--k)" stroke-width="6"/>' +
      '<path d="M268 144 Q260 124 272 108 M290 140 Q298 120 286 102 M310 146 Q302 128 314 112" fill="none" stroke="var(--l)" stroke-width="3" stroke-linecap="round"/>'
    ),

    /* A21: 잔칫상의 떡 케이크와 초 일곱 개 (70세) */
    A21: S(
      '<rect width="400" height="300" fill="var(--sky)"/>' +
      '<path d="M100 0V210M200 0V210M300 0V210" stroke="var(--l)" stroke-width="2"/>' +
      '<rect y="206" width="400" height="94" fill="var(--l)"/>' +
      '<rect y="252" width="400" height="48" fill="var(--b)"/>' +
      '<line x1="0" y1="206" x2="400" y2="206" stroke="var(--m)" stroke-width="3"/>' +
      '<g stroke="var(--k)" stroke-width="2.5">' +
      '<rect x="176" y="232" width="48" height="34" fill="var(--m)"/>' +
      '<ellipse cx="200" cy="266" rx="56" ry="10" fill="var(--m)"/>' +
      '<ellipse cx="200" cy="232" rx="116" ry="16" fill="var(--m)"/>' +
      '<rect x="102" y="166" width="196" height="64" rx="8" fill="var(--l)"/>' +
      '<rect x="132" y="114" width="136" height="54" rx="8" fill="var(--l)"/>' +
      '</g>' +
      '<rect x="102" y="192" width="196" height="14" fill="var(--b)"/>' +
      '<rect x="132" y="138" width="136" height="10" fill="var(--a)"/>' +
      '<circle cx="152" cy="114" r="6" fill="var(--a)"/>' +
      '<circle cx="200" cy="114" r="6" fill="var(--b)"/>' +
      '<circle cx="248" cy="114" r="6" fill="var(--a)"/>' +
      '<g stroke="var(--k)" stroke-width="1.5">' +
      '<path d="M144 76H151V114H144ZM180 68H187V114H180ZM214 68H221V114H214ZM250 76H257V114H250Z" fill="var(--b)"/>' +
      '<path d="M162 72H169V114H162ZM232 72H239V114H232Z" fill="var(--l)"/>' +
      '<rect x="197" y="64" width="7" height="50" rx="2" fill="var(--a)"/>' +
      '</g>' +
      '<path d="M147 58Q152 67 147 74Q142 67 147 58ZM165 54Q170 63 165 70Q160 63 165 54ZM183 50Q188 59 183 66Q178 59 183 50ZM200 46Q205 55 200 62Q195 55 200 46ZM217 50Q222 59 217 66Q212 59 217 50ZM235 54Q240 63 235 70Q230 63 235 54ZM253 58Q258 67 253 74Q248 67 253 58Z" fill="var(--a)"/>'
    )
  };

  function photo(id) {
    return photos[id] || '';
  }

  function year(el, text, play, baseDelay) {
    if (!el) { return; }
    var str = String(text || '');
    if (!str) {
      el.innerHTML = '';
      return;
    }
    var base = typeof baseDelay === 'number' ? baseDelay : 120;
    var anim = !!play;
    var html = '<span class="yr-svg' + (anim ? ' is-play' : '') + '" aria-label="' + str + '">';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      var strokes = DIGITS[ch];
      if (!strokes) { continue; }
      var d0 = base + i * 110;
      html += '<svg viewBox="0 0 40 56" aria-hidden="true">';
      for (var j = 0; j < strokes.length; j++) {
        var dur = strokes.length === 1 ? 150 : (j === 0 ? 100 : 80);
        var delay = strokes.length === 1 ? d0 : (j === 0 ? d0 : d0 + 70);
        html += '<path pathLength="1" style="--d:' + delay + 'ms;--dur:' + dur + 'ms" d="' + strokes[j] + '"/>';
      }
      html += '</svg>';
    }
    html += '</span>';
    el.innerHTML = html;
  }

  return {
    photos: photos,
    photo: photo,
    year: year
  };
})();
