// Thư viện chung cho diễn đàn XenForo 2 của Thiên Địa (thiendia8.cc) — loại "forum" của Tàng Công Các (hợp đồng vbook
// "News & Forum"). Cần `config.js` khai trước: BASE_URL, SITE_NAME, IMAGE_HEADERS.
// Gốc từ bản dùng chung của voz / gvn / kenhsinhvien, thêm các điểm riêng của Thiên Địa:
// - trang danh mục box cha dùng lưới `a.gfCompact-item` (Gái Gọi theo quận, Ăn Chơi 3 miền…);
// - danh sách chủ đề có 3 kiểu markup: `.structItem--thread` (chuẩn), `.tdpg-card` (card gái gọi), `.gfCard` (card truyện);
// - chủ đề kiểu bài viết có bài đầu là `article.message--article` (không có khối người dùng, không có số bài);
// - cảm xúc không có microdata; hồ sơ người viết đặt tên trường ở `title` của icon.

// ---------------------------------------------------------------- URL

// Link tương đối / "//host" / tuyệt đối ⇒ tuyệt đối theo BASE_URL. Rỗng / "javascript:" / "data:" ⇒ "". Ngoặc vuông
// trong query (`c[title_only]`, link phân trang tìm kiếm) và dấu cách được mã hoá để URL hợp lệ với bộ tải của app.
function absUrl(href) {
    var s = String(href || '').trim().replace(/&amp;/g, '&');
    if (!s || /^(javascript|data|mailto):/i.test(s) || s.charAt(0) === '#') return '';
    if (!/^https?:\/\//i.test(s)) {
        if (s.indexOf('//') === 0) s = 'https:' + s;
        else s = BASE_URL + (s.charAt(0) === '/' ? '' : '/') + s;
    }
    return s.replace(/\[/g, '%5B').replace(/\]/g, '%5D').replace(/ /g, '%20');
}

// Link bất kỳ trong một chủ đề (trang N, bài, latest, unread) ⇒ link gốc "BASE/threads/ten.123/" (đổi tên miền cũ về
// BASE_URL). Không phải link chủ đề ⇒ "".
function threadBase(href) {
    var url = absUrl(href);
    var m = /^(https?:\/\/[^\/?#]+(?:\/[^?#]*?)?\/threads\/(?:[^\/?#]*\.)?\d+)(?:[\/?#].*)?$/i.exec(url);
    if (!m) return '';
    return m[1].replace(/^https?:\/\/[^\/]+/i, BASE_URL) + '/';
}

// ---------------------------------------------------------------- Phần tử

// Phần tử đầu / cuối khớp `selector` trong `scope`, **null khi không có**. Đừng kiểm `select(…).first()` bằng `if (!x)`:
// trong app (JSDom) `first()` / `last()` / `get()` của danh sách rỗng trả một phần tử rỗng (luôn "có"), không trả null.
function firstOf(scope, selector) {
    var els = scope.select(selector);
    return els.size() > 0 ? els.first() : null;
}

function lastOf(scope, selector) {
    var els = scope.select(selector);
    return els.size() > 0 ? els.last() : null;
}

// ---------------------------------------------------------------- Tải trang

// Tải một trang HTML của diễn đàn. Trả { doc } hoặc { error } (Response.error dựng sẵn). Trang đăng nhập (box riêng tư /
// tìm kiếm bắt đăng nhập — có nơi trả kèm mã 403, vd chủ đề trong box Clip Sex) ⇒ lỗi kèm hướng dẫn "Mở link lỗi" (trình
// duyệt của app chép cookie đăng nhập về). Trang báo lỗi XenForo (tìm kiếm quá phổ biến, 404…) ⇒ lỗi kèm câu của diễn đàn.
function loadPage(url) {
    var response = fetch(url, { headers: { 'Referer': BASE_URL + '/' } });
    var doc = null;
    try {
        doc = response.html();
    } catch (e) {
        doc = null;
    }
    if (doc && isLoginPage(doc)) {
        return { error: Response.error(SITE_NAME + ' yêu cầu đăng nhập để xem trang này. Bấm "Mở link lỗi", đăng nhập rồi đóng trình duyệt để thử lại: ' + url) };
    }
    if (doc && isErrorPage(doc)) {
        var message = cleanText(doc.select('.p-body-pageContent .blockMessage').text());
        return { error: Response.error(SITE_NAME + ': ' + (message || 'trang báo lỗi') + ' — ' + url) };
    }
    if (!response.ok || !doc) return { error: Response.error('HTTP ' + response.status + ' ' + url) };
    return { doc: doc };
}

function isLoginPage(doc) {
    var template = String(doc.select('html').attr('data-template') || '');
    return template === 'login' || template === 'error' && doc.select('form[action*="login/login"]').size() > 0;
}

function isErrorPage(doc) {
    var template = String(doc.select('html').attr('data-template') || '');
    return template === 'error' || template === 'error_page';
}

// ---------------------------------------------------------------- Phân trang

// Trang hiện tại / tổng số trang của trang danh sách hoặc chủ đề (theo `.pageNav`). Không có thanh trang ⇒ 1 / 1.
function pageInfo(doc) {
    var currentEl = firstOf(doc, '.pageNav-page--current');
    var current = parseInt(currentEl ? currentEl.text() : '', 10) || 1;
    var total = current;
    doc.select('.pageNav-main .pageNav-page a').forEach(function (a) {
        var n = parseInt(String(a.text()).replace(/[^\d]/g, ''), 10);
        if (n > total) total = n;
    });
    var max = parseInt(doc.select('input.js-pageJumpPage').attr('max'), 10);
    if (max > total) total = max;
    return { current: current, total: total };
}

// Link trang kế (nút "Tiếp" của `.pageNav`), tuyệt đối; hết trang ⇒ "".
function nextPageUrl(doc) {
    var next = firstOf(doc, 'a.pageNav-jump--next');
    return next ? absUrl(next.attr('href')) : '';
}

// ---------------------------------------------------------------- Chuỗi / số

function escapeHtml(text) {
    return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function cleanText(text) {
    return String(text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

// "26,129" / "1.234" ⇒ 26129 (bỏ dấu phân cách nghìn). Không có số ⇒ 0.
function toInt(text) {
    return parseInt(String(text || '').replace(/[^\d]/g, ''), 10) || 0;
}

// Màu nhãn tiền tố chủ đề XenForo (`label--<màu>`) ⇒ [nền, chữ] cho `<tag bg color>` của Tàng Công Các.
var LABEL_COLORS = {
    'red': ['#d32f2f', '#ffffff'], 'orange': ['#f57c00', '#ffffff'], 'yellow': ['#fbc02d', '#000000'],
    'green': ['#388e3c', '#ffffff'], 'lightGreen': ['#7cb342', '#ffffff'], 'olive': ['#827717', '#ffffff'],
    'blue': ['#1976d2', '#ffffff'], 'skyBlue': ['#0288d1', '#ffffff'], 'royalBlue': ['#303f9f', '#ffffff'],
    'purple': ['#7b1fa2', '#ffffff'], 'gray': ['#616161', '#ffffff'], 'silver': ['#9e9e9e', '#000000'],
    'primary': ['#185886', '#ffffff'], 'accent': ['#e8a32a', '#000000']
};

// Nhãn tiền tố (`.label`) và badge truyện của Thiên Địa (`.gfStoryBadge`: Đang ra / Hoàn thành) ⇒ chuỗi
// `<tag bg color>…</tag> ` đặt trước tên.
function labelTags(el) {
    var out = '';
    el.select('.label, .gfStoryBadge').forEach(function (label) {
        var text = cleanText(label.text());
        if (!text) return;
        var colors = null;
        var cls = String(label.className() || '');
        var m = /label--([A-Za-z]+)/.exec(cls);
        if (m && LABEL_COLORS[m[1]]) colors = LABEL_COLORS[m[1]];
        if (/gfStoryBadge--ongoing/.test(cls)) colors = ['#4d3a12', '#ffc766'];
        else if (/gfStoryBadge--complete/.test(cls)) colors = ['#1f4d2e', '#8ee0a6'];
        out += colors
            ? '<tag bg="' + colors[0] + '" color="' + colors[1] + '">' + escapeHtml(text) + '</tag> '
            : '<tag>' + escapeHtml(text) + '</tag> ';
    });
    return out;
}

// Ảnh đại diện / ảnh bìa trong một khối (bỏ avatar chữ cái mặc định — không có `img`).
function avatarOf(el) {
    var img = firstOf(el, 'img');
    if (!img) return '';
    return absUrl(img.attr('src'));
}

// ---------------------------------------------------------------- Ván (node)

// Một `.node` của trang chủ / chuyên mục ⇒ item ván (`threads`, `posts`, action mở danh sách chủ đề) hoặc null
// (liên kết ngoài, trang tĩnh). Node có box con (hoặc `node--category`) ⇒ action `explore`: trang đó là trang danh mục
// (vd Gái Gọi Hà Nội, Góc Chị Em, Truyện Sex — trang chỉ có box con hoặc box con + chủ đề).
function nodeItem(node) {
    var a = firstOf(node, '.node-title a');
    if (!a) return null;
    var link = absUrl(a.attr('href'));
    var name = cleanText(a.text());
    if (!link || !name || link.indexOf(BASE_URL) !== 0) return null;
    var cls = String(node.className() || '');
    if (/node--link|node--page/.test(cls)) return null;
    var stats = node.select('.node-stats dd');
    if (stats.size() === 0) stats = node.select('.node-statsMeta dd');
    var item = {
        name: name,
        link: link,
        description: cleanText(node.select('.node-description').text()),
        threads: stats.size() > 0 ? cleanText(stats.get(0).text()) : '',
        posts: stats.size() > 1 ? cleanText(stats.get(1).text()) : '',
        host: BASE_URL
    };
    var subs = subNodeItems(node, name);
    item.action = /node--category/.test(cls) || subs.length > 0
        ? { type: 'explore', name: name, script: 'explore.js', input: link }
        : { type: 'list', name: name, script: 'list.js', input: link };
    return item;
}

// Ván con liệt kê trong một `.node` (danh sách phẳng / menu "Diễn đàn con") ⇒ item ván (tên "↳ …").
function subNodeItems(node, parentName) {
    var items = [];
    node.select('.node-subNodeFlatList a.subNodeLink, .node-subNodeMenu a.menu-linkRow').forEach(function (a) {
        var link = absUrl(a.attr('href'));
        var name = cleanText(a.text());
        if (!link || !name || link.indexOf(BASE_URL) !== 0) return;
        var isCategory = /subNodeLink--category/.test(String(a.className() || ''));
        items.push({
            name: '↳ ' + name,
            link: link,
            description: 'Box con của ' + parentName,
            host: BASE_URL,
            action: isCategory
                ? { type: 'explore', name: name, script: 'explore.js', input: link }
                : { type: 'list', name: name, script: 'list.js', input: link }
        });
    });
    return items;
}

// Ô box con dạng lưới của trang danh mục Thiên Địa (`a.gfCompact-item`: Gái Gọi theo quận, Ăn Chơi 3 miền…) ⇒ item ván.
// Số trong ngoặc `.gfCompact-count` ("(14)") là số chủ đề của box.
function compactItems(container) {
    var items = [];
    container.select('a.gfCompact-item').forEach(function (a) {
        var link = absUrl(a.attr('href'));
        var name = cleanText(a.select('.gfCompact-name').text()) || cleanText(a.text());
        if (!link || !name || link.indexOf(BASE_URL) !== 0) return;
        items.push({
            name: name,
            link: link,
            description: 'Box con',
            host: BASE_URL,
            threads: String(toInt(a.select('.gfCompact-count').text())),
            action: { type: 'list', name: name, script: 'list.js', input: link }
        });
    });
    return items;
}

// Mọi ván của một trang (trang chủ / chuyên mục / trang danh mục): [{ title, items }] theo khối chuyên mục; trang không
// chia khối ⇒ một nhóm.
function boardGroups(doc) {
    var groups = [];
    var seen = {};
    function collect(container) {
        var items = [];
        container.select('.node').forEach(function (node) {
            var item = nodeItem(node);
            if (!item || seen[item.link]) return;
            seen[item.link] = true;
            items.push(item);
            subNodeItems(node, item.name).forEach(function (sub) {
                if (seen[sub.link]) return;
                seen[sub.link] = true;
                items.push(sub);
            });
        });
        compactItems(container).forEach(function (item) {
            if (seen[item.link]) return;
            seen[item.link] = true;
            items.push(item);
        });
        return items;
    }
    doc.select('.block--category').forEach(function (block) {
        var headerLink = firstOf(block, '.block-header a');
        var title = cleanText(headerLink ? headerLink.text() : block.select('.block-header').text());
        var items = collect(block);
        if (items.length) groups.push({ title: title || SITE_NAME, items: items });
    });
    if (!groups.length) {
        var items = collect(doc);
        if (items.length) groups.push({ title: cleanText(doc.select('h1.p-title-value').text()) || SITE_NAME, items: items });
    }
    return groups;
}

// ---------------------------------------------------------------- Chủ đề trong danh sách

// Một `.structItem--thread` ⇒ item chủ đề (`type: forum`) hoặc null.
function threadItem(e) {
    var title = firstOf(e, '.structItem-title');
    if (!title) return null;
    var a = firstOf(title, 'a[data-tp-primary]') || lastOf(title, 'a[href*="/t/"], a[href*="/threads/"]');
    if (!a) return null;
    var link = threadBase(a.attr('href'));
    var text = cleanText(a.text());
    if (!link || !text) return null;
    var meta = e.select('.structItem-cell--meta dd');
    var item = {
        name: labelTags(title) + escapeHtml(text),
        link: link,
        host: BASE_URL,
        type: 'forum',
        author: cleanText(e.attr('data-author')) || cleanText(e.select('.structItem-minor .username').text()),
        avatar: avatarOf(firstOf(e, '.structItem-cell--icon') || e),
        time: String(e.select('.structItem-startDate time').attr('data-timestamp') || ''),
        replies: meta.size() > 0 ? cleanText(meta.get(0).text()) : '',
        views: meta.size() > 1 ? cleanText(meta.get(1).text()) : '',
        pinned: e.select('.structItem-status--sticky').size() > 0,
        locked: e.select('.structItem-status--locked').size() > 0
    };
    var lastUser = cleanText(e.select('.structItem-cell--latest .username').text());
    var lastTime = String(e.select('.structItem-cell--latest time').attr('data-timestamp') || '');
    if (lastUser || lastTime) item.last_post = { user: lastUser, time: lastTime };
    // "Bài mới" / tìm kiếm: tên ván nằm trong dòng phụ (link tới /f/ hoặc /forums/).
    var board = lastOf(e, '.structItem-parts a[href*="/f/"], .structItem-parts a[href*="/forums/"]');
    if (board) item.board = cleanText(board.text());
    var pages = lastOf(e, '.structItem-pageJump a');
    if (pages) item.description = toInt(pages.text()) + ' trang';
    return item;
}

// Một `.tdpg-card` (template `thiendia_pg_forum` — box Gái Gọi theo quận) ⇒ item chủ đề hoặc null.
// Card không có số trả lời / lượt xem / giờ: chỉ tiêu đề (kèm nhãn giá `span.label`), bìa, tác giả, ghim / khoá / nổi bật.
function tdpgCardItem(card) {
    var linkA = firstOf(card, 'a.tdpg-cardLink') || firstOf(card, 'a.tdpg-ctt') || firstOf(card, 'a[href*="/threads/"]');
    if (!linkA) return null;
    var link = threadBase(linkA.attr('href'));
    var titleEl = firstOf(card, 'a.tdpg-ctt');
    if (!titleEl) titleEl = linkA;
    var tags = labelTags(titleEl);
    titleEl.select('.label, .label-append').remove();
    var text = cleanText(titleEl.text());
    if (!link || !text) return null;
    var cls = String(card.className() || '');
    var item = {
        name: tags + escapeHtml(text),
        link: link,
        host: BASE_URL,
        type: 'forum',
        author: cleanText(card.attr('data-author')),
        cover: avatarOf(firstOf(card, '.tdpg-cimg') || card),
        pinned: /(^|\s)is-sticky(\s|$)/.test(cls),
        locked: card.select('.tdpg-cTL .tdpg-cIco').size() > 0,
        hot: firstOf(card, '.tdpg-lb') !== null
    };
    var meta = cleanText(card.select('.tdpg-cmeta').text());
    if (meta) item.description = meta;
    return item;
}

// Một `.gfCard` (template `gf_grid_forum_view` — box truyện như Truyện Hentai) ⇒ item chủ đề hoặc null.
// Có bìa, badge truyện (Đang ra / Hoàn thành), số chương, tác giả, số trả lời, giờ.
function gfCardItem(card) {
    // Tiêu đề có thể kèm link lọc tiền tố (`a.labelLink` → `?prefix_id=…`) đứng trước link chủ đề ⇒ lấy link chủ đề.
    var titleEl = firstOf(card, 'h3.gfCard-title') || firstOf(card, '.gfCard-title');
    if (!titleEl) return null;
    var a = lastOf(titleEl, 'a[href*="/threads/"]') || firstOf(titleEl, 'a');
    if (!a) return null;
    var link = threadBase(a.attr('href'));
    var text = cleanText(a.text());
    if (!link || !text) return null;
    var story = firstOf(card, '.gfStoryRow');
    var meta = firstOf(card, '.gfCard-meta');
    var replies = '';
    if (meta) {
        var m = /(?:Trả lời|Replies)\s*:\s*([\d.,KkMm]+)/.exec(cleanText(meta.text()));
        if (m) replies = m[1];
    }
    var item = {
        name: labelTags(titleEl) + (story ? labelTags(story) : '') + escapeHtml(text),
        link: link,
        host: BASE_URL,
        type: 'forum',
        author: cleanText(meta ? meta.select('a.username').text() : '') || cleanText(card.attr('data-author')),
        cover: avatarOf(firstOf(card, '.gfCard-coverLink') || card),
        time: String(card.select('.gfCard-meta time').attr('data-timestamp') || '')
    };
    if (replies) item.replies = replies;
    var chapters = cleanText(story ? story.select('.gfStoryMeta').text() : '');
    if (chapters) item.description = chapters;
    return item;
}

// Mọi chủ đề của một trang danh sách (cả ba kiểu markup của Thiên Địa), bỏ trùng theo link.
function threadItems(doc) {
    var data = [];
    var seen = {};
    function add(item) {
        if (!item || seen[item.link]) return;
        seen[item.link] = true;
        data.push(item);
    }
    doc.select('.structItem--thread').forEach(function (e) { add(threadItem(e)); });
    doc.select('.tdpg-card').forEach(function (e) { add(tdpgCardItem(e)); });
    doc.select('.gfCard').forEach(function (e) { add(gfCardItem(e)); });
    return data;
}

// ---------------------------------------------------------------- Nội dung bài

// Dọn `.bbWrapper` của một bài thành HTML cho bộ vẽ của app: trích dẫn có "X đã nói:" đậm, spoiler thành trích dẫn thu
// gọn, ảnh tải lười lấy link thật (ảnh đính kèm thu nhỏ ⇒ ảnh gốc), biểu tượng cảm xúc thành ảnh cỡ chữ, thẻ xem trước link
// thành một dòng link, video lấy `data-src`. Sửa thẳng trên phần tử rồi trả `html()`.
function cleanContent(el) {
    if (!el) return '';
    el.select('noscript, script, style, .bbCodeBlock-expandLink, .bbCodeBlock-shrinkLink, .js-unfurl-favicon').remove();

    // Trích dẫn: tiêu đề "X đã nói:" (link nhảy tới bài gốc) ⇒ chữ đậm.
    el.select('.bbCodeBlock--quote > .bbCodeBlock-title').forEach(function (t) {
        var text = cleanText(t.text());
        t.setHtml(text ? '<b>' + escapeHtml(text) + '</b>' : '');
    });

    // Ảnh.
    el.select('img').forEach(function (img) {
        var cls = String(img.className() || '');
        if (/smilie|emoji/.test(cls)) {
            var icon = absUrl(img.attr('src'));
            if (icon) img.setAttr('src', icon);
            img.setAttr('srcset', '');
            img.setAttr('data-inline', '1');
            img.setAttr('title', '');
            return;
        }
        var src = pickImage(img);
        if (!src) {
            img.remove();
            return;
        }
        img.setAttr('src', src);
        img.setAttr('data-src', src);
        img.setAttr('data-url', '');
        img.setAttr('srcset', '');
        img.setAttr('title', '');
        img.setAttr('width', '');
        img.setAttr('height', '');
    });

    // Video tải lười: `<source data-src>`.
    el.select('video source[data-src], video[data-src]').forEach(function (s) {
        var src = absUrl(s.attr('data-src'));
        if (src) s.setAttr('src', src);
    });
    el.select('video[data-poster]').forEach(function (v) {
        var poster = absUrl(v.attr('data-poster'));
        if (poster) v.setAttr('poster', poster);
    });

    // Thẻ xem trước link (unfurl) ⇒ "🔗 Tên trang" + mô tả, trong một trích dẫn ngắn.
    el.select('.bbCodeBlock--unfurl').forEach(function (u) {
        var url = absUrl(u.attr('data-url'));
        var title = cleanText(u.select('.contentRow-header').text()) || url;
        var desc = cleanText(u.select('.contentRow-snippet').text());
        u.removeClass('bbCodeBlock--unfurl');
        u.setHtml(url
            ? '<blockquote><p>🔗 <a href="' + escapeHtml(url) + '">' + escapeHtml(title) + '</a></p>' + (desc ? '<p><i>' + escapeHtml(desc) + '</i></p>' : '') + '</blockquote>'
            : '');
    });

    // Spoiler ⇒ trích dẫn thu gọn có tiêu đề. Lặp tới khi hết (spoiler lồng nhau: thay ngoài trước, trong lộ ra ở lượt sau).
    for (var guard = 0; guard < 50; guard++) {
        var sp = firstOf(el, '.bbCodeSpoiler');
        if (!sp) break;
        var label = cleanText(sp.select('.bbCodeSpoiler-button .button-text').text()) || 'Spoiler';
        var body = firstOf(sp, '.bbCodeSpoiler-content');
        var inner = body ? body.html() : '';
        sp.removeClass('bbCodeSpoiler');
        sp.setHtml('<blockquote data-fold="1"><p><b>' + escapeHtml(label) + '</b></p>' + inner + '</blockquote>');
    }
    el.select('button').remove();

    return String(el.html() || '').trim();
}

// Link ảnh thật của một `img` trong bài: ảnh đính kèm thu nhỏ bọc trong link tới ảnh gốc ⇒ link gốc; ảnh tải lười ⇒
// `data-src` (proxy / đính kèm của diễn đàn); không có ⇒ `src` / `data-url` (bỏ `data:`).
function pickImage(img) {
    var parent = img.parent();
    if (parent && String(parent.tagName()).toLowerCase() === 'a') {
        var href = absUrl(parent.attr('href'));
        if (/\/attachments\//.test(href)) return href;
    }
    var candidates = [img.attr('data-src'), img.attr('src'), img.attr('data-url')];
    for (var i = 0; i < candidates.length; i++) {
        var url = absUrl(candidates[i]);
        if (url) return url;
    }
    return '';
}

// Tệp đính kèm cuối bài: ảnh ⇒ HTML `<img>` nối vào nội dung; video ⇒ `<video>`, âm thanh ⇒ `<audio>`; tệp khác ⇒
// `attachments` của hợp đồng. Theme Thiên Địa gắn `file--linked` cho **mọi** tệp trong khối "Đính kèm" (kể cả tệp không
// chèn trong bài) nên không bỏ theo lớp đó: chỉ bỏ tệp đã hiện trong bài — ảnh chèn inline (`div.bbImageWrapper` / `img`
// cùng slug `/attachments/<slug>` hoặc cùng tên) và video inline (cùng URL, bỏ query).
function postAttachments(article, body) {
    var inlineSlugs = {};
    var inlineNames = {};
    var inlineVideos = {};
    if (body) {
        body.select('.bbImageWrapper, img').forEach(function (el) {
            var url = absUrl(el.attr('data-src') || el.attr('src') || '');
            var m = /\/attachments\/([^\/?#]+?)(?:\.\d+)?\/?(?:[?#].*)?$/i.exec(url);
            if (m) inlineSlugs[m[1].toLowerCase()] = 1;
            var title = cleanText(el.attr('title')).toLowerCase();
            if (title) inlineNames[title] = 1;
        });
        body.select('video').forEach(function (v) {
            var srcs = [v.attr('src'), v.select('source[src]').attr('src')];
            for (var i = 0; i < srcs.length; i++) {
                var u = absUrl(srcs[i]).split('?')[0].split('#')[0];
                if (u) inlineVideos[u] = 1;
            }
        });
    }
    var images = [];
    var files = [];
    article.select('.message-attachments li.file, .message-attachments li.attachment').forEach(function (li) {
        var a = firstOf(li, 'a.file-preview') || firstOf(li, 'a[href]');
        var link = a ? absUrl(a.attr('href')) : '';
        if (!link) return;
        var name = cleanText(li.select('.file-name').text()) || cleanText(li.select('.file-name').attr('title')) || cleanText(li.select('img').attr('alt'));
        var kind = String(a ? a.attr('data-type') : '').toLowerCase();
        var slug = /\/attachments\/([^\/?#]+?)(?:\.\d+)?\/?(?:[?#].*)?$/i.exec(link);
        if ((slug && inlineSlugs[slug[1].toLowerCase()]) || (name && inlineNames[name.toLowerCase()]) || inlineVideos[link.split('?')[0].split('#')[0]]) return;
        var hasVideo = li.select('video').size() > 0;
        if (kind === 'image' || !kind && li.select('img').size() > 0 && /\.(jpe?g|png|gif|webp|bmp|heic|avif)\b/i.test(name || link)) {
            images.push('<p><img src="' + escapeHtml(link) + '"></p>');
        } else if (kind === 'video' || hasVideo || /\.(mp4|m4v|mov|webm)\b/i.test(name)) {
            images.push('<video controls src="' + escapeHtml(link) + '"></video>');
        } else if (kind === 'audio' || /\.(mp3|m4a|aac|ogg|opus|wav|flac)\b/i.test(name)) {
            images.push('<audio controls src="' + escapeHtml(link) + '"></audio>');
        } else {
            files.push({ type: 'file', link: link, name: name, size: cleanText(li.select('.file-meta').text()) });
        }
    });
    return { html: images.join(''), files: files };
}

// Hàng cảm xúc: biểu tượng từng loại; một loại ⇒ đếm vào loại đó, nhiều loại ⇒ tổng vào `likes`. Người thả = tên trong
// dòng "A, B và N người khác". Thiên Địa không có microdata ⇒ tổng lấy từ tên `<bdi>` (+ N nếu có "và N người khác").
function postReactions(article) {
    var total = toInt(article.select('.message-microdata meta[itemprop="userInteractionCount"]').attr('content'));
    var reactions = [];
    article.select('.reactionsBar .reactionSummary img').forEach(function (img) {
        reactions.push({ type: cleanText(img.attr('title') || img.attr('alt')), icon: absUrl(img.attr('src')), count: 0, users: [] });
    });
    var users = [];
    article.select('.reactionsBar-link bdi').forEach(function (b) {
        var name = cleanText(b.text());
        if (name) users.push(name);
    });
    if (total === 0) {
        var m = /và\s+([\d.,KkMm]+)\s+người khác/i.exec(cleanText(article.select('.reactionsBar-link').text()));
        if (m) total = users.length + toInt(m[1]);
        else if (users.length > 0) total = users.length;
    }
    if (reactions.length === 0 && total > 0) {
        return { reactions: [], likes: total };
    }
    if (reactions.length === 1) {
        reactions[0].count = Math.max(total, users.length);
        reactions[0].users = users;
        return { reactions: reactions, likes: 0 };
    }
    if (reactions.length > 1) reactions[0].users = users;
    return { reactions: reactions, likes: total };
}

// Một `article.message--post` (hoặc `article.message--article` — bài đầu chủ đề kiểu bài viết) ⇒ bài (hợp đồng
// `posts.js`) hoặc null (bài bị xoá / ẩn không có nội dung).
function postItem(article, starter) {
    var body = firstOf(article, '.message-body .bbWrapper');
    if (!body) return null;
    var userBox = firstOf(article, '.message-user') || article;
    var name = cleanText(article.attr('data-author')) || cleanText(userBox.select('.message-name').text());
    // Avatar chỉ lấy trong khối `.message-avatar` — bài `message--article` không có khối này, tránh lấy nhầm ảnh trong bài.
    var avatarBox = firstOf(article, '.message-avatar');
    var titleEl = firstOf(userBox, '.message-userTitle');
    var userTitle = '';
    if (titleEl) userTitle = cleanText(titleEl.select('b').text()) || cleanText(titleEl.text());
    var user = {
        name: name || 'Khách',
        avatar: avatarBox ? avatarOf(avatarBox) : '',
        link: absUrl(userBox.select('.message-name a').attr('href')),
        title: userTitle,
        badges: [],
        online: userBox.select('.message-avatar-online').size() > 0
    };
    userBox.select('.message-userBanner').forEach(function (b) {
        var text = cleanText(b.text());
        if (text) user.badges.push(text);
    });
    userBox.select('.message-userExtras dl').forEach(function (dl) {
        var dt = dl.select('dt');
        var key = cleanText(dt.text()).toLowerCase();
        if (!key) key = cleanText(dt.select('[title]').attr('title')).toLowerCase();
        var value = cleanText(dl.select('dd').text());
        if (/tham gia|joined/.test(key)) user.joined = value;
        else if (/bài viết|messages|posts/.test(key)) user.posts_count = toInt(value);
        else if (/reaction|cảm xúc|điểm/.test(key)) user.reputation = value;
    });

    var permalink = firstOf(article, '.message-attribution-opposite a[href*="post-"], .message-attribution-main a');
    var floor = '';
    article.select('.message-attribution-opposite li a').forEach(function (a) {
        var t = cleanText(a.text());
        if (/^#\d+$/.test(t)) floor = t.replace('#', '');
    });
    var attachments = postAttachments(article, body);
    var reactions = postReactions(article);
    var post = {
        id: String(article.attr('data-content') || article.attr('id') || ''),
        floor: floor,
        url: permalink ? absUrl(permalink.attr('href')) : '',
        is_op: !!starter && name === starter,
        time: String(article.select('.message-attribution-main time').attr('data-timestamp') || ''),
        user: user,
        content: cleanContent(body) + attachments.html,
        content_format: 'html',
        reactions: reactions.reactions,
        likes: reactions.likes,
        attachments: attachments.files
    };
    var edited = article.select('.message-lastEdit time').attr('data-timestamp');
    if (edited) post.edited = { time: String(edited) };
    var signature = firstOf(article, '.message-signature .bbWrapper');
    if (signature) {
        var sig = cleanContent(signature);
        if (sig) {
            post.signature = sig;
            post.signature_format = 'html';
        }
    }
    return post;
}

// Người lập chủ đề (dòng mô tả dưới tên chủ đề).
function threadStarter(doc) {
    var starter = firstOf(doc, '.p-description .username');
    return starter ? cleanText(starter.text()) : '';
}
