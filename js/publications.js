let arxivCounter = 0;
let paperCounter = 0;
let journalCounter = 0;

function escHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function safeIdFromTitle(title) {
  return String(title ?? "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "")
    .slice(0, 80);
}

function linkBtn(label, href) {
  if (!href || href === "None") return "";
  return `<a class="paper-btn" href="${escHtml(href)}" target="_blank" rel="noopener">${escHtml(label)}</a>`;
}

function toggleAuthors(id, expand) {
    const etAl = document.querySelector(`.et-al-${id}`);
    const fullAuthors = document.querySelector(`.full-authors-${id}`);
    if (!etAl || !fullAuthors) return;
    if (expand) {
      etAl.style.display = "none";
      fullAuthors.style.display = "inline";
    } else {
      etAl.style.display = "inline";
      fullAuthors.style.display = "none";
    }
  }

  function highlightMeHtml(s) {
    return String(s ?? "").replaceAll("Jaehong Yoon", `<span class="me">Jaehong Yoon</span>`);
  }

function buildBibtex({ type, key, title, authorBib, venueFull, year, arxivId }) {
    const bibTitle = title.replaceAll("&", "\\&").replaceAll("∞", "$\\infty$");
    if (type === "arxiv") {
        return `@article{${key},
    title={${bibTitle}},
    author={${authorBib}},
    journal={arXiv preprint arXiv:${arxivId}},
    year={${year}}
    }`;
    }
    if (type === "journal") {
      return `@article{${key},
      title={${bibTitle}},
      author={${authorBib}},
      journal={${venueFull}},
      year={${year}}
      }`;
    }
    return `@inproceedings{${key},
    title={${bibTitle}},
    author={${authorBib}},
    booktitle={${venueFull}},
    year={${year}}
    }`;
}

function renumberPublications() {
  for (const type of ['arxiv', 'conf', 'journal']) {
    const tags = document.querySelectorAll(`.paper-tag[data-type="${type}"]`);
    const prefix = {arxiv: 'P', conf: 'C', journal: 'J'}[type];
    tags.forEach((tag, index) => { tag.textContent = prefix + (tags.length - index); });
  }
}

function validArxivId(id) {
  return /^\d{4}\.\d{4,5}(v\d+)?$/.test(String(id ?? ''));
}

function _addCard({
    counter, prefix, decrement,
    type = "conf", // "conf" | "journal" | "arxiv"
    name_, year_, title_, author_, bib_author_,

    venue_,            // conf or journal name
    venue_full_name_,  // bibtex full venue

    project_, paper_, code_, dataset_,
    thumb_,
    venueNote = null,
    // et al toggle option
    toggleID = null,
    etalPreview = "",
    fullAuthorHTML = "",

    // for arxiv
    arxiv_ = null,
  }) {
    const container = document.getElementById(paperContainerId);
    if (!container) return;

    const hasArxivId = validArxivId(arxiv_);
    const bibId = `bib-${safeIdFromTitle(name_ || title_)}`;

    const thumbSrc =
      thumb_ && thumb_ !== "None"
        ? escHtml(thumb_)
        : "./materials/concept_figures/placeholder.png";

    // authors block
    let authorsHTML = "";
    if (toggleID) {
      authorsHTML = `
        <div class="paper-authors">
          ${highlightMeHtml(etalPreview)}
          <span class="et-al-${escHtml(toggleID)}"
                onclick="toggleAuthors('${escHtml(toggleID)}', true)"
                style="cursor:pointer;text-decoration:underline;">
            et al.
          </span>
          <span class="full-authors-${escHtml(toggleID)}" style="display:none;">
            ${highlightMeHtml(fullAuthorHTML)}
            <span onclick="toggleAuthors('${escHtml(toggleID)}', false)"
                  style="cursor:pointer;text-decoration:underline;margin-left:8px;">
              (▲ Hide)
            </span>
          </span>
        </div>
      `;
    } else {

      const authorHtml = highlightMeHtml(author_);
      authorsHTML = `<div class="paper-authors">${authorHtml}</div>`;
    }

    // meta line
    const venueNoteHtml = venueNote === "(To appear)"
      ? '<span class="venue-status">(To appear)</span>'
      : escHtml(venueNote);
    const metaHtml =
      type === "arxiv"

        ? `<span class="arxiv">${hasArxivId ? `arXiv ${escHtml(arxiv_)}` : `Preprint ${escHtml(year_)}`}</span>`
        : `<span class="venue">${escHtml(venue_)} ${escHtml(year_)} ${venueNoteHtml}</span>`;

    // bibtex
    const bib = buildBibtex({
      type,
      key: name_,
      title: title_,
      authorBib: bib_author_,
      venueFull: venue_full_name_,
      year: year_,
      arxivId: arxiv_ ?? "",
    });

    const projectBtn = linkBtn("Project", project_);
    const paperBtn =
      type === "arxiv"
        ? (hasArxivId ? `<a class="paper-btn" href="https://arxiv.org/abs/${escHtml(arxiv_)}" target="_blank" rel="noopener">Paper</a>` : "")
        : linkBtn("Paper", paper_);

    const datasetBtn = linkBtn("Dataset", dataset_);
    const codeBtn = linkBtn("Code", code_);

    const html = `
      <div class="paper-item" data-type=${type}>
        <div class="${type === 'arxiv' ? 'paper-thumb-arxiv' : 'paper-thumb'}">
          <img src="${thumbSrc}" alt="thumbnail" loading="lazy" decoding="async">
        </div>
        <div class="paper-content">
          <div class="paper-title">
            <span class="paper-tag" data-type=${type}>${prefix}${counter}</span>
            ${escHtml(title_)}
          </div>

          ${authorsHTML}

          <div class="paper-meta">
            ${metaHtml}
          </div>

          <div class="paper-links">
            ${projectBtn}
            ${paperBtn}
            ${codeBtn}
            ${datasetBtn}
            ${type !== "arxiv" || hasArxivId ? `<button class="paper-btn" type="button" aria-controls="${bibId}" aria-expanded="false" onclick="show('${bibId}')">BibTeX</button>` : ""}
          </div>

          <div id="${bibId}" class="bib-popup">
            <pre><code>${type !== "arxiv" || hasArxivId ? escHtml(bib) : ""}</code></pre>
          </div>
        </div>
      </div>
    `;

    container.insertAdjacentHTML("beforeend", html);
    decrement();
  }

  function addPaperCard(
    name_, year_, title_, author_, bib_author_,
    venue_, venue_full_name_,
    project_ = "None",
    paper_ = "None",
    code_ = "None",
    dataset_ = "None",
    thumb_ = "None",
    venueNote = "",
    toggleID = null,
    etalPreview = "",
    fullAuthorHTML = "",
  ) {
    _addCard({
      type: "conf",
      counter: paperCounter,
      prefix: "C",
      decrement: () => paperCounter--,
      name_, year_, title_, author_, bib_author_,
      venue_, venue_full_name_,
      project_, paper_, code_, dataset_,
      thumb_, venueNote,
      toggleID, etalPreview, fullAuthorHTML,
    });
  }

  function addJournalCard(
    name_, year_, title_, author_, bib_author_,
    venue_, venue_full_name_,
    project_ = "None",
    paper_ = "None",
    code_ = "None",
    dataset_ = "None",
    thumb_ = "None",
    venueNote = "",
    toggleID = null,
    etalPreview = "",
    fullAuthorHTML = "",
  ) {
    _addCard({
      type: "journal",
      counter: journalCounter,
      prefix: "J",
      decrement: () => journalCounter--,
      name_, year_, title_, author_, bib_author_,
      venue_, venue_full_name_,
      project_, paper_, code_, dataset_,
      thumb_, venueNote,
      toggleID, etalPreview, fullAuthorHTML
    });
  }

  function addArxivCard(
    name_, year_, title_, author_, bib_author_,
    arxiv_,
    project_ = "None",
    paper_ = "None",
    code_ = "None",
    dataset_ = "None",
    thumb_ = "None",
    toggleID = null,
    etalPreview = "",
    fullAuthorHTML = ""
  ) {
    _addCard({
      type: "arxiv",
      counter: arxivCounter,
      prefix: "P",
      decrement: () => arxivCounter--,
      name_, year_, title_, author_, bib_author_,
      venue_: "", venue_full_name_: "",
      project_, paper_, code_, dataset_,
      thumb_,
      toggleID, etalPreview, fullAuthorHTML,
      arxiv_,
    });
  }
