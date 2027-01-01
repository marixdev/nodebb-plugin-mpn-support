<div class="container py-4">
  <h1>Support Center</h1>
  <nav class="d-flex flex-wrap gap-2 mb-4" aria-label="Servers">{{{ each servers }}}<a class="btn {{{ if servers.selected }}}btn-primary{{{ else }}}btn-outline-secondary{{{ end }}}" href="{servers.href}">{servers.os} · {servers.masked}</a>{{{ end }}}</nav>
  {{{ if server }}}
    {{{ if ticket }}}
      <a href="{base}?server={server}">← My tickets</a><h2 class="h4 mt-3">#{ticket.tid} — {ticket.title}</h2><p>{ticket.status}</p>
      {{{ each ticket.posts }}}<div class="card card-body mb-3"><strong>{{{ if ticket.posts.bySupport }}}Support team{{{ else }}}You{{{ end }}}</strong><div style="white-space:pre-wrap;overflow-wrap:anywhere">{ticket.posts.content}</div></div>{{{ end }}}
      {{{ if !ticket.locked }}}<form method="post" action="{action}" class="d-flex flex-column gap-2"><input type="hidden" name="_csrf" value="{csrf}"><input type="hidden" name="server" value="{server}"><label for="mpn-reply">Reply</label><textarea class="form-control" id="mpn-reply" name="content" rows="5" maxlength="8000" required></textarea><button class="btn btn-primary align-self-start">Send</button></form>{{{ end }}}
    {{{ else }}}
      <section class="card card-body mb-4"><h2 class="h5">New ticket</h2><form method="post" action="{action}" class="d-flex flex-column gap-2"><input type="hidden" name="_csrf" value="{csrf}"><input type="hidden" name="server" value="{server}"><input type="hidden" name="requestId" value="{requestId}"><label for="mpn-title">Subject</label><input class="form-control" id="mpn-title" name="title" required maxlength="160"><label for="mpn-content">Describe the problem</label><textarea name="content" id="mpn-content" class="form-control" rows="5" maxlength="8000" required></textarea><small>Do not share passwords, private keys, or sensitive website data.</small><button class="btn btn-primary align-self-start">Send</button></form></section>
      <h2 class="h5">My tickets</h2><ul class="list-group">{{{ each tickets }}}<li class="list-group-item d-flex justify-content-between gap-2"><a href="{tickets.href}">#{tickets.tid} — {tickets.title}</a><span>{tickets.status}</span></li>{{{ end }}}</ul>
    {{{ end }}}
  {{{ else }}}<p>Activate a server to use support.</p><a href="{config.relative_path}/activate" class="btn btn-primary">Activate Mini Panel</a>{{{ end }}}
</div>
