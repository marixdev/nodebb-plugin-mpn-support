<div class="container py-4">
  <h1 class="mb-4">{labels.title}</h1>
  {{{ if unavailable }}}
    <div class="alert alert-warning" role="status">{labels.unavailable}</div>
  {{{ else }}}
    {{{ if hasServers }}}
      <nav class="d-flex flex-wrap gap-2 mb-4" aria-label="{labels.server}">
        <a class="btn {{{ if allSelected }}}btn-primary{{{ else }}}btn-outline-secondary{{{ end }}}" href="{base}">{labels.allServers}</a>
        {{{ each servers }}}
          <a class="btn {{{ if servers.selected }}}btn-primary{{{ else }}}btn-outline-secondary{{{ end }}}" href="{servers.href}">{servers.os} · {servers.masked}</a>
        {{{ end }}}
      </nav>
      {{{ if ticket }}}
        <a href="{ticketBack}">← {labels.back}</a>
        <div class="d-flex align-items-center gap-2 flex-wrap my-3"><h2 class="h4 mb-0">#{ticket.tid} — {ticket.title}</h2><span class="badge text-bg-secondary">{ticket.statusLabel}</span></div>
        {{{ each ticket.posts }}}
          <div class="card card-body mb-3"><strong>{{{ if ticket.posts.bySupport }}}{labels.team}{{{ else }}}{labels.you}{{{ end }}}</strong><div data-mpn-message style="white-space:pre-wrap;overflow-wrap:anywhere">{ticket.posts.content}</div></div>
        {{{ end }}}
        <nav class="d-flex gap-2 mb-3">{{{ if prevHref }}}<a class="btn btn-outline-secondary" href="{prevHref}">{labels.previous}</a>{{{ end }}}{{{ if nextHref }}}<a class="btn btn-outline-secondary" href="{nextHref}">{labels.next}</a>{{{ end }}}</nav>
        {{{ if !ticket.locked }}}
          <form method="post" action="{action}" class="d-flex flex-column gap-2">
            <input type="hidden" name="_csrf" value="{csrf}"><input type="hidden" name="server" value="{server}">
            <label for="mpn-reply">{labels.reply}</label><textarea data-mpn-editor class="form-control" id="mpn-reply" name="content" rows="5" maxlength="8000" required></textarea><button class="btn btn-primary align-self-start">{labels.send}</button>
          </form>
        {{{ end }}}
      {{{ else }}}
        <h2 class="h4 mb-3">{labels.myTickets}</h2>
        {{{ if hasTickets }}}
          {{{ each ticketGroups }}}
            <section class="card mb-3">
              <div class="card-header d-flex align-items-center justify-content-between gap-2">
                <strong>{ticketGroups.os} · {ticketGroups.masked}</strong>
                {{{ if ticketGroups.showAll }}}<a href="{ticketGroups.href}">{labels.viewAll}</a>{{{ end }}}
              </div>
              <ul class="list-group list-group-flush">
                {{{ each ticketGroups.tickets }}}
                  <li class="list-group-item d-flex align-items-center justify-content-between gap-2">
                    <a href="{ticketGroups.tickets.href}" class="text-break">#{ticketGroups.tickets.tid} — {ticketGroups.tickets.title}</a><span class="badge text-bg-secondary">{ticketGroups.tickets.statusLabel}</span>
                  </li>
                {{{ end }}}
              </ul>
            </section>
          {{{ end }}}
        {{{ else }}}
          <p class="text-secondary">{labels.noTickets}</p>
        {{{ end }}}
        <nav class="d-flex gap-2 mb-4">{{{ if prevHref }}}<a class="btn btn-outline-secondary" href="{prevHref}">{labels.previous}</a>{{{ end }}}{{{ if nextHref }}}<a class="btn btn-outline-secondary" href="{nextHref}">{labels.next}</a>{{{ end }}}</nav>
        <section class="card card-body mb-4">
          <h2 class="h5">{labels.newTicket}</h2>
          <form method="post" action="{action}" class="d-flex flex-column gap-2">
            <input type="hidden" name="_csrf" value="{csrf}"><input type="hidden" name="requestId" value="{requestId}">
            <label for="mpn-server">{labels.server}</label>
            <select name="server" id="mpn-server" class="form-select" required>
              {{{ each servers }}}<option value="{servers.id}" {{{ if servers.selected }}}selected{{{ end }}}>{servers.os} · {servers.masked}</option>{{{ end }}}
            </select>
            <label for="mpn-title">{labels.subject}</label><input class="form-control" id="mpn-title" name="title" required maxlength="160">
            <label for="mpn-content">{labels.problem}</label><textarea data-mpn-editor name="content" id="mpn-content" class="form-control" rows="5" maxlength="8000" required></textarea>
            <small class="text-secondary">{labels.privacy}</small><button class="btn btn-primary align-self-start">{labels.send}</button>
          </form>
        </section>
      {{{ end }}}
    {{{ else }}}
      <p class="text-secondary">{labels.noTickets}</p>
      <p>{labels.activateRequired}</p><a href="{config.relative_path}/activate" class="btn btn-primary">{labels.activate}</a>
    {{{ end }}}
  {{{ end }}}
</div>
