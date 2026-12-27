'use strict';
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tl = n => '₺' + Math.round(n).toLocaleString('tr-TR');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('fizyohome.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('fizyohome.' + k, JSON.stringify(v)); } catch {} }
};

/* İlçe merkezleri (yaklaşık enlem, boylam) */
const ILCE = {
  'Ataşehir':[40.984,29.107],'Bakırköy':[40.980,28.873],'Beşiktaş':[41.043,29.009],'Beylikdüzü':[41.001,28.642],
  'Kadıköy':[40.991,29.027],'Kartal':[40.888,29.186],'Maltepe':[40.924,29.131],'Pendik':[40.876,29.235],
  'Şişli':[41.060,28.987],'Üsküdar':[41.023,29.015]
};
const ALAN = {ameliyat:'Ameliyat sonrası', felc:'Felç (inme) rehabilitasyonu', yasli:'Yaşlı bakımı ve denge', hareket:'Hareket kısıtlılığı'};

/* Örnek veriler: gerçek kişiler değildir */
const UZMAN = [
  {id:1,ad:'Elif Karaca',ilce:'Kadıköy',alan:['ameliyat','hareket'],yil:9,puan:4.9,yorum:64,ucret:1500,one:true,y:['Diz ameliyatından sonra annemi yeniden yürüttü, çok sabırlıydı.','Her seansın sonunda ne yapacağımızı yazılı bıraktı.']},
  {id:2,ad:'Murat Aydın',ilce:'Üsküdar',alan:['felc','yasli'],yil:14,puan:4.8,yorum:91,ucret:1750,one:false,y:['Babam üç ayda kolunu kullanmaya başladı.','Dakik ve çok bilgili.']},
  {id:3,ad:'Zeynep Tuna',ilce:'Beşiktaş',alan:['yasli','hareket'],yil:6,puan:4.7,yorum:38,ucret:1300,one:false,y:['Dedem egzersizleri artık kendisi istiyor.','Evdeki halıları bile düşme riskine göre düzenletti.']},
  {id:4,ad:'Can Yıldırım',ilce:'Şişli',alan:['ameliyat','felc'],yil:11,puan:4.9,yorum:77,ucret:1800,one:true,y:['Kalça protezi sonrası süreci çok net anlattı.','Raporlar sayesinde yurt dışından takip edebildim.']},
  {id:5,ad:'Selin Aksoy',ilce:'Maltepe',alan:['ameliyat','yasli'],yil:7,puan:4.6,yorum:29,ucret:1250,one:false,y:['Güler yüzlü, annem kendisini çok sevdi.','Saatleri bize göre ayarladı.']},
  {id:6,ad:'Hakan Demirel',ilce:'Bakırköy',alan:['felc','hareket'],yil:16,puan:4.8,yorum:102,ucret:1900,one:false,y:['İnme sonrası deneyimi hemen belli oluyor.','Gerçekçi hedefler koydu.']},
  {id:7,ad:'Derya Koç',ilce:'Pendik',alan:['yasli','felc'],yil:8,puan:4.7,yorum:45,ucret:1200,one:false,y:['Yatağa bağlı hastayla çalışmayı iyi biliyor.','Bize de doğru taşıma tekniğini öğretti.']},
  {id:8,ad:'Emre Şahin',ilce:'Beylikdüzü',alan:['ameliyat','hareket'],yil:5,puan:4.5,yorum:21,ucret:1100,one:false,y:['Omuz ameliyatımdan sonra hızlı toparladım.','İletişimi çok iyi.']}
];
const KIM = [
  ['ameliyat','20860603','Ameliyat sonrası iyileşme sürecinde olanlar','Protez, bağ ve kırık ameliyatlarından sonra hareket açıklığını ve gücü geri kazanmak için.','Fizyoterapist, hastanın dizine tedavi uyguluyor'],
  ['felc','10847989','Felçli hastalar','Kol, el ve yürüme becerilerini adım adım yeniden çalışmak için.','Hasta, elinde küçük bir egzersiz topu sıkıyor'],
  ['yasli','7551678','Yaşlı hastalar','Denge, kas gücü ve düşmeden güvenle yürümek için.','İki kişi yaşlı bir adamın evinde yürümesine destek oluyor'],
  ['hareket','29372743','Hareket kısıtlılığı bulunanlar','Merdiven, yatak ve banyo gibi günlük işlerde daha bağımsız olmak için.','Yaşlı bir kadın, yardım alarak merdivenden iniyor']
];
const foto = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/* Menü */
const menu = ac => { $('nav').classList.toggle('open', ac); $('menuBtn').setAttribute('aria-expanded', ac); };
$('menuBtn').onclick = () => menu(!$('nav').classList.contains('open'));
$('nav').onclick = () => menu(false);

/* Kimler için */
$('who').innerHTML = KIM.map(([k, f, b, t, alt]) => `<article><img loading="lazy" src="${foto(f, 800)}" alt="${alt}"><h3>${b}</h3><p>${t}</p><button data-alan="${k}">Uzmanları gör</button></article>`).join('');
$('who').onclick = e => { const k = e.target.dataset.alan; if (k) { $('fAlan').value = k; yalnizFav = false; listele(); git(); } };

/* Arama ve liste */
const ilceler = Object.keys(ILCE).map(i => `<option${i === 'Kadıköy' ? ' selected' : ''}>${i}</option>`).join('');
const alanlar = '<option value="">Tümü</option>' + Object.entries(ALAN).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
for (const p of ['ara', 'f']) { $(p + 'Ilce').innerHTML = ilceler; $(p + 'Alan').innerHTML = alanlar; }
const git = () => $('bul').scrollIntoView();
$('ara').onsubmit = e => { e.preventDefault(); $('fIlce').value = $('araIlce').value; $('fAlan').value = $('araAlan').value; yalnizFav = false; listele(); git(); };
for (const id of ['fIlce', 'fAlan', 'fSira']) $(id).onchange = () => listele();

const km = (a, b) => {
  const r = Math.PI / 180, [x1, y1] = ILCE[a], [x2, y2] = ILCE[b];
  const h = Math.sin((x2 - x1) * r / 2) ** 2 + Math.cos(x1 * r) * Math.cos(x2 * r) * Math.sin((y2 - y1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const harf = ad => ad.split(' ').map(s => s[0]).join('');
const nokta = n => n.toFixed(1).replace('.', ',');

let fav = store.get('fav', []), yalnizFav = false;
function listele() {
  const i = $('fIlce').value, a = $('fAlan').value, s = $('fSira').value;
  const l = UZMAN.filter(u => (!a || u.alan.includes(a)) && (!yalnizFav || fav.includes(u.id))).map(u => ({...u, km: km(i, u.ilce)}));
  l.sort({yakin: (x, y) => x.km - y.km, puan: (x, y) => y.puan - x.puan || y.yorum - x.yorum, ucret: (x, y) => x.ucret - y.ucret}[s]);
  $('sonuc').textContent = l.length + ' uzman bulundu';
  $('favSay').textContent = fav.length; $('favF').setAttribute('aria-pressed', yalnizFav);
  $('liste').innerHTML = l.map(u => `<article class="card${u.one ? ' one' : ''}">
    <div class="av" aria-hidden="true">${harf(u.ad)}</div>
    <div>${u.one ? '<span class="tag">Öne çıkan</span>' : ''}<h3>Fzt. ${u.ad}</h3>
    <p><b>★ ${nokta(u.puan)}</b> (${u.yorum} yorum), ${u.yil} yıl deneyim</p>
    <p>${u.ilce}, ${u.km < 1 ? 'sizin ilçenizde' : 'yaklaşık ' + Math.round(u.km) + ' km'}</p>
    <div class="chips">${u.alan.map(k => `<span>${ALAN[k]}</span>`).join('')}</div></div>
    <div class="end"><strong>${tl(u.ucret)} <small>/ seans</small></strong><button class="heart" data-fav="${u.id}" aria-pressed="${fav.includes(u.id)}" aria-label="Fzt. ${u.ad} favorilerde">♥</button><button class="btn" data-id="${u.id}" aria-label="Fzt. ${u.ad} için profil ve randevu">Profil ve randevu</button></div>
  </article>`).join('') || '<p>Bu seçimle eşleşen favoriniz yok. Kartlardaki kalbe dokunarak uzman kaydedebilirsiniz.</p>';
}
$('favF').onclick = () => { yalnizFav = !yalnizFav; listele(); };
$('liste').onclick = e => { const f = +e.target.dataset.fav; if (f) { fav = fav.includes(f) ? fav.filter(x => x !== f) : [...fav, f]; store.set('fav', fav); listele(); document.querySelector(`[data-fav="${f}"]`)?.focus(); return; } const id = e.target.dataset.id; if (id) randevuAc(UZMAN.find(u => u.id == id)); };

/* Yönlendirme */
const YON = {
  ameliyat: 'Ameliyat sonrası dönemde eklem hareketini ve kas gücünü geri kazandırmaya odaklanan bir uzman uygundur.',
  felc: 'Kol, el, denge ve yürüme becerilerini yeniden çalıştıran, inme deneyimi olan bir uzman uygundur.',
  yasli: 'Denge, kas gücü ve düşme riskine odaklanan bir uzman uygundur.',
  hareket: 'Eklem açıklığı ve günlük hareketler üzerine çalışan bir uzman uygundur.'
};
const yonBul = () => {
  const v = Object.fromEntries(new FormData($('yon')));
  const k = v.d !== 'diger' ? v.d : v.y === '1' ? 'yasli' : 'hareket';
  const ek = v.h === '2' ? ' Yatakta egzersiz ve doğru taşıma konusunda deneyimini de sorun.' : v.h === '1' ? ' Baston veya yürüteç kullanımını da birlikte değerlendirin.' : '';
  $('yonB').textContent = ALAN[k]; $('yonT').textContent = YON[k] + ek;
  $('yonS').textContent = UZMAN.filter(u => u.alan.includes(k)).length + ' uzmanı göster';
  return k;
};
$('yon').onchange = yonBul;
$('yon').onsubmit = e => { e.preventDefault(); $('fAlan').value = yonBul(); yalnizFav = false; listele(); git(); };
yonBul();

/* Yazı boyutu */
const boyut = b => { document.documentElement.classList.toggle('buyuk', b); $('buyut').setAttribute('aria-pressed', b); $('buyut').textContent = b ? 'Yazıları küçült' : 'Yazıları büyüt'; store.set('buyuk', b); };
$('buyut').onclick = () => boyut(!document.documentElement.classList.contains('buyuk'));
boyut(store.get('buyuk', false));

/* Randevu */
const dlg = $('dlg');
$('kapat').onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
const ac = h => { $('dlgIc').innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
let randevular = store.get('randevular', []);
const kaydet = () => { store.set('randevular', randevular); $('randevuSay').textContent = randevular.length; };
const gunAd = d => d.toLocaleDateString('tr-TR', {weekday: 'long', day: 'numeric', month: 'long'});
const SAAT = ['09:00', '11:00', '13:30', '15:30', '17:30'];

function randevuAc(u) {
  const gunler = [];
  for (let n = 1; gunler.length < 6; n++) {
    const d = new Date(); d.setDate(d.getDate() + n);
    if (d.getDay()) gunler.push(d);
  }
  ac(`<h2 id="dlgBas">Fzt. ${u.ad}</h2>
  <p>★ ${nokta(u.puan)}, ${u.yil} yıl deneyim, ${u.ilce}. ${u.alan.map(k => ALAN[k]).join(', ')}. Seans ${tl(u.ucret)}.</p>
  <h3>Örnek hasta yorumları</h3>${u.y.map(t => `<blockquote>${t}</blockquote>`).join('')}
  <form id="rf">
    <h3 id="gB">Gün</h3><div class="pick" role="radiogroup" aria-labelledby="gB">${gunler.map((d, i) => `<label><input type="radio" name="gun" value="${gunAd(d)}"${i ? '' : ' checked'}><span>${d.toLocaleDateString('tr-TR', {weekday: 'short', day: 'numeric', month: 'short'})}</span></label>`).join('')}</div>
    <h3 id="sB">Saat</h3><div class="pick" role="radiogroup" aria-labelledby="sB" id="saatler"></div>
    <h3>Hasta bilgileri</h3>
    <div class="two">
      <label for="rAd">Hastanın adı<input id="rAd" name="ad" required maxlength="60" autocomplete="off"></label>
      <label for="rKim">Randevuyu alan<select id="rKim" name="kim"><option>Hastanın kendisi</option><option>Hasta yakını</option></select></label>
      <label class="wide" for="rNot">Kısa not (isteğe bağlı)<input id="rNot" name="not" maxlength="120" placeholder="Örneğin: 3. kat, asansör var"></label>
    </div>
    <button class="btn">Randevuyu oluştur</button>
    <p class="note" style="margin-top:14px">Tanıtım sürümü: bilgiler yalnızca bu tarayıcıda saklanır, kimseye gönderilmez.</p>
  </form>`);
  const f = $('rf');
  const saatCiz = () => {
    const gi = [...f.gun].findIndex(r => r.checked), gun = f.gun.value;
    let ilk = true;
    $('saatler').innerHTML = SAAT.map((s, i) => {
      const dolu = (u.id + gi + i) % 4 === 0 || randevular.some(r => r.uz === u.ad && r.gun === gun && r.saat === s);
      const sec = !dolu && ilk; if (sec) ilk = false;
      return `<label><input type="radio" name="saat" value="${s}" required${dolu ? ' disabled' : ''}${sec ? ' checked' : ''}><span>${s}</span></label>`;
    }).join('');
  };
  saatCiz();
  f.onchange = e => { if (e.target.name === 'gun') saatCiz(); };
  f.onsubmit = e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    if (!v.ad.trim()) { f.ad.value = ''; f.reportValidity(); return; }
    randevular.push({id: Date.now(), uz: u.ad, gun: v.gun, saat: v.saat, ad: v.ad.trim(), kim: v.kim, not: v.not.trim(), ucret: u.ucret});
    kaydet(); liste2('Randevunuz oluşturuldu');
  };
}
function liste2(baslik) {
  ac(`<h2 id="dlgBas">${baslik}</h2>` + (randevular.length
    ? randevular.map(r => `<div class="appt"><p><b>${esc(r.gun)}, ${esc(r.saat)}</b><br>Fzt. ${esc(r.uz)}, ${tl(r.ucret)}<br>Hasta: ${esc(r.ad)} (${esc(r.kim).toLocaleLowerCase('tr')})${r.not ? '<br>Not: ' + esc(r.not) : ''}</p><button data-sil="${r.id}">İptal et</button></div>`).join('') + '<p class="note">Bunlar tanıtım randevularıdır, gerçek bir ziyaret planlanmaz.</p>'
    : '<p>Henüz randevunuz yok. Listeden bir fizyoterapist seçerek ilk ev seansınızı oluşturabilirsiniz.</p><button class="btn" id="bulGit">Fizyoterapist bul</button>'));
  if ($('bulGit')) $('bulGit').onclick = () => { dlg.close(); git(); };
}
$('dlgIc').onclick = e => { const id = e.target.dataset.sil; if (id) { randevular = randevular.filter(r => r.id != id); kaydet(); liste2('Randevularım'); } };
$('randevuBtn').onclick = () => liste2('Randevularım');

/* Gelişim takibi */
const ORNEK = [
  [62, 8, 'Şişlik belirgin. Ayak bileği pompası ve destekli bükme çalışıldı. Yürüteçle 10 metre yürüdü.'],
  [71, 5, 'Ağrı 8’den 5’e indi. Yatak kenarında oturma ve kalkma eklendi.'],
  [80, 5, 'Yürüteçle 40 metre yürüdü. Ön uyluk kasında güçlenme var.'],
  [88, 4, 'Merdivende iki basamak denendi, destekle güvenliydi.'],
  [97, 3, 'Bastona geçildi. Gece ağrısı kalmadı.'],
  [105, 2, 'Desteksiz sandalyeden kalkıyor. Sonraki hedef: bir kat merdiveni bastonsuz çıkmak.']
];
let ekler = store.get('raporlar', []);
let SEANS = [...ORNEK, ...ekler];
const seansSec = n => {
  $('aci').textContent = SEANS[n][0] + '°';
  $('bars').innerHTML = SEANS.map(([a], i) => `<button data-n="${i}" aria-pressed="${i === n}" aria-label="${i + 1}. seans, ${a} derece">${a}°<i style="height:${a / 140 * 74}%"></i>${i + 1}</button>`).join('');
  $('rapor').innerHTML = `<h3>${n + 1}. seans raporu</h3><p>${esc(SEANS[n][2])}</p><p><b>Ağrı düzeyi: ${SEANS[n][1]}/10</b></p>`;
  $('sifirla').hidden = !ekler.length;
};
$('bars').onclick = e => { const b = e.target.closest('button'); if (b) { const n = +b.dataset.n; seansSec(n); $('bars').children[n].focus(); } };
const ekle = l => { ekler = l; store.set('raporlar', l); SEANS = [...ORNEK, ...l]; seansSec(SEANS.length - 1); };
seansSec(SEANS.length - 1);
$('sifirla').onclick = () => ekle([]);
const rfYaz = () => { $('rfAo').textContent = $('rfA').value + '°'; $('rfGo').textContent = $('rfG').value + '/10'; };
$('raporF').oninput = rfYaz; rfYaz();
$('raporF').onsubmit = e => {
  e.preventDefault();
  const not = $('rfN').value.trim();
  if (!not) { $('rfN').value = ''; $('raporF').reportValidity(); return; }
  ekle([...ekler, [+$('rfA').value, +$('rfG').value, not]].slice(-2));
  $('rfN').value = ''; $('takip').scrollIntoView();
};
const EGZ = [['Topuk kaydırma','3 set, 10 tekrar'],['Düz bacak kaldırma','3 set, 8 tekrar'],['Sandalyeden kalkma','2 set, 10 tekrar'],['Ev içinde yürüyüş','10 dakika'],['Buz uygulaması','15 dakika']];
const d0 = new Date(), bugun = [d0.getFullYear(), d0.getMonth() + 1, d0.getDate()].join('-');
const kayit = store.get('egz', {});
let bitti = kayit.gun === bugun ? kayit.bitti : [0, 1];
$('egz').innerHTML = EGZ.map(([a, m], i) => `<label for="e${i}"><input type="checkbox" id="e${i}"${bitti.includes(i) ? ' checked' : ''}><span>${a}<small>${m}</small></span></label>`).join('');
const egzYaz = () => { $('egzSay').textContent = bitti.length + '/' + EGZ.length; $('egzBar').style.width = bitti.length / EGZ.length * 100 + '%'; };
$('egz').onchange = () => { bitti = EGZ.map((_, i) => i).filter(i => $('e' + i).checked); store.set('egz', {gun: bugun, bitti}); egzYaz(); };
egzYaz();

/* Süreli egzersizler */
const HAREKET = [
  ['11674389','Oturarak kol kaldırma','Sandalyede dik oturun. İki kolu yavaşça yukarı kaldırın, nefes vererek indirin.',30,'Yaşlılar sandalyede oturup kollarını yukarı kaldırıyor'],
  ['11674390','Kolları yana açma','Omuzları gevşetin. Kolları omuz hizasında yana açın, kısa bir an bekleyip kapatın.',30,'Sandalyede oturan bir kişi kollarını iki yana açıyor'],
  ['12085633','Topla uzanma','Hafif bir topu iki elle tutun. Baş hizasına kaldırıp kucağınıza geri getirin.',40,'Bir grup yaşlı oturarak küçük topları havaya kaldırıyor'],
  ['34328480','Destekle yürüyüş','Yürüteçle, yanınızda biri varken düz bir zeminde küçük adımlarla yürüyün.',60,'Yaşlı bir kişi yürüteçle, yanındaki görevliyle birlikte yürüyor']
];
$('moves').innerHTML = HAREKET.map(([f, ad, t, sn, alt], i) => `<article><img loading="lazy" src="${foto(f, 700)}" alt="${alt}"><div><h3>${ad}</h3><p>${t}</p><div class="meter"><i></i></div><p class="sure"><b role="timer">${sn} sn</b><button class="btn" data-h="${i}" aria-label="${ad}: başlat">Başlat</button></p></div></article>`).join('');
let sayac, aktif = -1;
const hYaz = (i, kalan, durum) => {
  const k = $('moves').children[i], sn = HAREKET[i][3], b = k.querySelector('button');
  k.querySelector('b').textContent = durum === 'bitti' ? 'Tamamlandı' : kalan + ' sn';
  k.querySelector('.meter i').style.width = (sn - kalan) / sn * 100 + '%';
  b.textContent = durum === 'sayiyor' ? 'Durdur' : durum === 'bitti' ? 'Tekrarla' : 'Başlat';
  b.setAttribute('aria-label', HAREKET[i][1] + ': ' + b.textContent.toLocaleLowerCase('tr'));
};
$('moves').onclick = e => {
  if (!e.target.dataset.h) return;
  const i = +e.target.dataset.h, onceki = aktif;
  clearInterval(sayac); aktif = -1;
  if (onceki >= 0) hYaz(onceki, HAREKET[onceki][3]);
  if (onceki === i) return;
  const son = Date.now() + HAREKET[i][3] * 1000;
  aktif = i; hYaz(i, HAREKET[i][3], 'sayiyor');
  sayac = setInterval(() => {
    const kalan = Math.max(0, Math.ceil((son - Date.now()) / 1000));
    if (kalan) hYaz(i, kalan, 'sayiyor'); else { clearInterval(sayac); aktif = -1; hYaz(i, 0, 'bitti'); }
  }, 250);
};

/* Gelir hesaplayıcı */
const AYAR = [
  ['seans','Aylık gerçekleşen seans',50,3000,50,600,n => n.toLocaleString('tr-TR')],
  ['ucret','Ortalama seans ücreti',500,3000,50,1500,tl],
  ['oran','Komisyon oranı',5,30,1,15,n => '%' + n],
  ['kisi','Öne çıkan fizyoterapist',0,300,5,40,n => n],
  ['bedel','Aylık öne çıkarma bedeli',100,2000,50,750,tl]
];
$('sliders').innerHTML = AYAR.map(([k, ad, mn, mx, st, v]) => `<label for="s_${k}">${ad}<b id="o_${k}"></b></label><input type="range" id="s_${k}" min="${mn}" max="${mx}" step="${st}" value="${v}">`).join('');
const hesapla = () => {
  const v = {};
  for (const [k, , , , , , yaz] of AYAR) { v[k] = +$('s_' + k).value; $('o_' + k).textContent = yaz(v[k]); }
  const a = v.seans * v.ucret * v.oran / 100, b = v.kisi * v.bedel, t = a + b;
  $('toplam').textContent = tl(t); $('gK').textContent = tl(a); $('gO').textContent = tl(b);
  $('pK').style.width = a / t * 100 + '%'; $('pO').style.width = b / t * 100 + '%';
};
$('sliders').oninput = hesapla;

hesapla(); listele(); kaydet();
}
