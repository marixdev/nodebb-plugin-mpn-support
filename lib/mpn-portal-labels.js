'use strict';

const keys = ['title','myTickets','allServers','noTickets','newTicket','server','subject','problem','privacy','send','previous','next','viewAll','back','team','you','reply','activateRequired','activate','unavailable'];
const data = {
	en: ['Support Center','My tickets','All servers','No support tickets yet.','New ticket','Server','Subject','Describe the problem','Do not share passwords, private keys, or sensitive website data.','Send','Previous','Next','View all','Back to tickets','Support team','You','Reply','Activate a server to use support.','Activate Mini Panel','Support is temporarily unavailable.'],
	vi: ['Trung tâm hỗ trợ','Phiếu hỗ trợ của tôi','Tất cả VPS','Bạn chưa có phiếu hỗ trợ nào.','Tạo phiếu hỗ trợ','VPS','Tiêu đề','Mô tả vấn đề','Không gửi mật khẩu, khóa riêng hoặc dữ liệu website nhạy cảm.','Gửi','Trước','Tiếp theo','Xem tất cả','Quay lại danh sách','Đội ngũ hỗ trợ','Bạn','Trả lời','Hãy kích hoạt VPS để sử dụng hỗ trợ.','Kích hoạt Mini Panel','Hệ thống hỗ trợ hiện tạm thời không khả dụng.'],
	zh: ['支持中心','我的工单','所有服务器','暂无支持工单。','新建工单','服务器','主题','描述问题','请勿分享密码、私钥或敏感网站数据。','发送','上一页','下一页','查看全部','返回工单','支持团队','你','回复','激活服务器后使用支持服务。','激活 Mini Panel','支持服务暂时不可用。'],
	ja: ['サポートセンター','マイチケット','すべてのサーバー','サポートチケットはまだありません。','新規チケット','サーバー','件名','問題の説明','パスワード、秘密鍵、機密データを共有しないでください。','送信','前へ','次へ','すべて表示','チケット一覧へ','サポートチーム','あなた','返信','サーバーを有効化してサポートを利用してください。','Mini Panel を有効化','サポートは一時的に利用できません。'],
	ko: ['지원 센터','내 문의','모든 서버','아직 지원 문의가 없습니다.','새 문의','서버','제목','문제 설명','비밀번호, 개인 키 또는 민감한 웹사이트 데이터를 공유하지 마세요.','보내기','이전','다음','모두 보기','문의 목록으로','지원팀','나','답변','서버를 활성화한 후 지원을 이용하세요.','Mini Panel 활성화','지원 서비스를 일시적으로 이용할 수 없습니다.'],
	de: ['Support-Center','Meine Tickets','Alle Server','Noch keine Support-Tickets.','Neues Ticket','Server','Betreff','Problem beschreiben','Keine Passwörter, privaten Schlüssel oder sensiblen Website-Daten teilen.','Senden','Zurück','Weiter','Alle ansehen','Zurück zu Tickets','Support-Team','Du','Antworten','Aktiviere einen Server, um Support zu nutzen.','Mini Panel aktivieren','Der Support ist vorübergehend nicht verfügbar.'],
	fr: ['Centre d’assistance','Mes tickets','Tous les serveurs','Aucun ticket d’assistance.','Nouveau ticket','Serveur','Sujet','Décrivez le problème','Ne partagez pas de mots de passe, clés privées ou données sensibles.','Envoyer','Précédent','Suivant','Tout afficher','Retour aux tickets','Équipe d’assistance','Vous','Répondre','Activez un serveur pour utiliser l’assistance.','Activer Mini Panel','Assistance temporairement indisponible.'],
	es: ['Centro de soporte','Mis tickets','Todos los servidores','Todavía no hay tickets de soporte.','Nuevo ticket','Servidor','Asunto','Describe el problema','No compartas contraseñas, claves privadas ni datos sensibles.','Enviar','Anterior','Siguiente','Ver todos','Volver a los tickets','Equipo de soporte','Tú','Responder','Activa un servidor para usar el soporte.','Activar Mini Panel','El soporte no está disponible temporalmente.'],
	'pt-br': ['Central de suporte','Meus chamados','Todos os servidores','Ainda não há chamados de suporte.','Novo chamado','Servidor','Assunto','Descreva o problema','Não compartilhe senhas, chaves privadas ou dados sensíveis.','Enviar','Anterior','Próximo','Ver todos','Voltar aos chamados','Equipe de suporte','Você','Responder','Ative um servidor para usar o suporte.','Ativar Mini Panel','O suporte está temporariamente indisponível.'],
	id: ['Pusat Dukungan','Tiket saya','Semua server','Belum ada tiket dukungan.','Tiket baru','Server','Subjek','Jelaskan masalah','Jangan bagikan kata sandi, kunci pribadi, atau data situs sensitif.','Kirim','Sebelumnya','Berikutnya','Lihat semua','Kembali ke tiket','Tim dukungan','Anda','Balas','Aktifkan server untuk menggunakan dukungan.','Aktifkan Mini Panel','Dukungan sementara tidak tersedia.'],
	ru: ['Центр поддержки','Мои обращения','Все серверы','Пока нет обращений в поддержку.','Новое обращение','Сервер','Тема','Опишите проблему','Не передавайте пароли, закрытые ключи и конфиденциальные данные.','Отправить','Назад','Далее','Показать все','К обращениям','Команда поддержки','Вы','Ответить','Активируйте сервер для доступа к поддержке.','Активировать Mini Panel','Поддержка временно недоступна.'],
	tr: ['Destek Merkezi','Destek taleplerim','Tüm sunucular','Henüz destek talebi yok.','Yeni talep','Sunucu','Konu','Sorunu açıklayın','Parolaları, özel anahtarları veya hassas site verilerini paylaşmayın.','Gönder','Önceki','Sonraki','Tümünü gör','Taleplere dön','Destek ekibi','Siz','Yanıtla','Destek için bir sunucuyu etkinleştirin.','Mini Panel’i etkinleştir','Destek geçici olarak kullanılamıyor.'],
	th: ['ศูนย์ช่วยเหลือ','คำขอของฉัน','เซิร์ฟเวอร์ทั้งหมด','ยังไม่มีคำขอรับความช่วยเหลือ','คำขอใหม่','เซิร์ฟเวอร์','หัวข้อ','อธิบายปัญหา','อย่าแชร์รหัสผ่าน คีย์ส่วนตัว หรือข้อมูลเว็บไซต์ที่ละเอียดอ่อน','ส่ง','ก่อนหน้า','ถัดไป','ดูทั้งหมด','กลับไปที่คำขอ','ทีมสนับสนุน','คุณ','ตอบกลับ','เปิดใช้งานเซิร์ฟเวอร์เพื่อใช้บริการช่วยเหลือ','เปิดใช้งาน Mini Panel','บริการช่วยเหลือไม่พร้อมใช้งานชั่วคราว'],
	fil: ['Sentro ng suporta','Mga tiket ko','Lahat ng server','Wala pang ticket ng suporta.','Bagong ticket','Server','Paksa','Ilarawan ang problema','Huwag magbahagi ng password, private key, o sensitibong datos.','Ipadala','Nakaraan','Susunod','Tingnan lahat','Bumalik sa mga tiket','Support team','Ikaw','Tumugon','I-activate ang server para magamit ang suporta.','I-activate ang Mini Panel','Pansamantalang hindi available ang suporta.'],
};
const statusKeys = ['new','open','waiting','stale','solved','closed'];
const inProgress = { en:'In progress', vi:'Đang thực hiện', zh:'处理中', ja:'対応中', ko:'처리 중', de:'In Bearbeitung', fr:'En cours', es:'En curso', 'pt-br':'Em andamento', id:'Sedang diproses', ru:'В работе', tr:'İşleniyor', th:'กำลังดำเนินการ', fil:'Kasalukuyang inaasikaso' };
const statuses = {
	en: ['New','Open','Waiting','Stale','Solved','Closed'],
	vi: ['Mới','Đang xử lý','Đang chờ','Chưa phản hồi','Đã giải quyết','Đã đóng'],
	zh: ['新建','处理中','等待','未更新','已解决','已关闭'],
	ja: ['新規','対応中','待機中','未更新','解決済み','終了'],
	ko: ['신규','처리 중','대기 중','미응답','해결됨','닫힘'],
	de: ['Neu','Offen','Wartend','Inaktiv','Gelöst','Geschlossen'],
	fr: ['Nouveau','Ouvert','En attente','Inactif','Résolu','Fermé'],
	es: ['Nuevo','Abierto','En espera','Inactivo','Resuelto','Cerrado'],
	'pt-br': ['Novo','Aberto','Aguardando','Inativo','Resolvido','Fechado'],
	id: ['Baru','Terbuka','Menunggu','Tidak aktif','Selesai','Ditutup'],
	ru: ['Новое','Открыто','Ожидание','Неактивно','Решено','Закрыто'],
	tr: ['Yeni','Açık','Bekliyor','Etkin değil','Çözüldü','Kapatıldı'],
	th: ['ใหม่','กำลังดำเนินการ','รอการตอบกลับ','ไม่มีความเคลื่อนไหว','แก้ไขแล้ว','ปิดแล้ว'],
	fil: ['Bago','Bukas','Naghihintay','Hindi aktibo','Nalutas','Sarado'],
};
function portalLabels(raw) {
	let lang = typeof raw === 'string' ? raw.toLowerCase() : 'en';
	if (lang === 'zh-cn') lang = 'zh';
	if (lang === 'en-gb' || lang === 'en-us') lang = 'en';
	if (lang === 'pt') lang = 'pt-br';
	if (!Object.hasOwn(data, lang)) lang = 'en';
	return { ...Object.fromEntries(keys.map((key,i)=>[key,data[lang][i]])), statuses: { ...Object.fromEntries(statusKeys.map((key,i)=>[key,statuses[lang][i]])), inprogress: inProgress[lang] } };
}
module.exports = { portalLabels, locales: Object.keys(data) };
