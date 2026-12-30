<script lang="ts">
  import '../app.css';
  import type { LayoutProps } from './$types';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import Compass from '@lucide/svelte/icons/compass';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import NotebookPen from '@lucide/svelte/icons/notebook-pen';
  import ChartNoAxesColumn from '@lucide/svelte/icons/chart-no-axes-column';
  import SquarePen from '@lucide/svelte/icons/square-pen';
  import Search from '@lucide/svelte/icons/search';
  import Flame from '@lucide/svelte/icons/flame';
  import X from '@lucide/svelte/icons/x';
  import Menu from '@lucide/svelte/icons/menu';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import UserRound from '@lucide/svelte/icons/user-round';
  import LogIn from '@lucide/svelte/icons/log-in';
  import { searchKey } from '../lib/study';
  import Sound from '../lib/ui/Sound.svelte';
  import Companion from '../lib/ui/Companion.svelte';
  let { data, children }: LayoutProps = $props();
  const nav = [
    { name: 'Hôm nay', href: '/', icon: LayoutGrid },
    { name: 'Khám phá', href: '/courses', icon: Compass },
    { name: 'Khóa của tôi', href: '/library', icon: BookOpen },
    { name: 'Sổ lỗi sai', href: '/mistakes', icon: NotebookPen },
    { name: 'Tiến độ', href: '/progress', icon: ChartNoAxesColumn },
    { name: 'Soạn bài', href: '/studio', icon: SquarePen }
  ];
  let menu = $state(false);
  let search = $state<HTMLDialogElement>();
  let query = $state('');
  let catalog = $derived(
    data.courses.map((c) => ({
      ...c,
      key: searchKey([c.title, c.subject, ...c.lessons.map((l) => l.title)].join(' '))
    }))
  );
  let term = $derived(searchKey(query));
  let results = $derived(catalog.filter((c) => c.key.includes(term)));
  function showSearch() {
    query = '';
    search?.showModal();
    search?.querySelector('input')?.focus();
  }
  function keyboard(e: KeyboardEvent) {
    if (e.key === 'Escape') menu = false;
    if (search && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      showSearch();
    }
  }
</script>

<svelte:window onkeydown={keyboard} />
{#if data.pathname.startsWith('/learn/')}
  {#key data.pathname}{@render children()}{/key}
{:else}
  <div class="shell">
    <a class="skip" href="#main">Đến nội dung</a>
    {#if menu}<button class="veil" aria-label="Đóng menu" onclick={() => (menu = false)}
      ></button>{/if}
    <aside class={{ open: menu }}>
      <div class="between">
        <a href="/" class="wordmark" onclick={() => (menu = false)}>
          <img src="/mark.svg" alt="" width="40" height="40" /><span>Learn<b>Skillz</b></span>
        </a>
        <button class="mobile icon" aria-label="Đóng" onclick={() => (menu = false)}>
          <X size={18} />
        </button>
      </div>
      <nav aria-label="Chính">
        {#each nav as item, i}
          {#if i === 5}<hr />{/if}
          <a
            href={item.href}
            aria-current={(
              item.href === '/' ? data.pathname === '/' : data.pathname.startsWith(item.href)
            )
              ? 'page'
              : undefined}
            onclick={() => (menu = false)}
          >
            <item.icon size={21} strokeWidth={2.1} />{item.name}
          </a>
        {/each}
      </nav>
      <div class="grow"></div>
      {#if data.user.isAnonymous}
        <div class="invite">
          <div class="wave"><Companion mood="wave" /></div>
          <h3>Lưu tiến độ học</h3>
          <p>Tiếp tục học trên mọi thiết bị với tài khoản miễn phí.</p>
          <a class="btn" href="/account" onclick={() => (menu = false)}>
            <LogIn size={17} /> Đăng nhập
          </a>
        </div>
      {:else}
        <a class="profile" href="/account" onclick={() => (menu = false)}>
          <UserRound size={20} /><span>{data.user.name}</span><ArrowRight size={17} />
        </a>
      {/if}
    </aside>
    <div class="workspace">
      <header>
        <div class="toolbar">
          <button
            class="icon mobile"
            aria-label="Mở menu"
            aria-expanded={menu}
            onclick={() => (menu = true)}
          >
            <Menu size={20} />
          </button>
          <a class="wordmark mobile" href="/">
            <img src="/mark.svg" alt="" width="31" height="31" /><span>Learn<b>Skillz</b></span>
          </a>
          <button class="search" aria-label="Tìm kiếm khóa học" onclick={showSearch}>
            <Search size={19} /><span>Tìm kiếm khóa học...</span><kbd>Ctrl K</kbd>
          </button>
          <div class="grow"></div>
          <a
            href="/progress"
            title="Chuỗi ngày học"
            class="streak"
            aria-label={'Chuỗi ' + data.calendar.streak + ' ngày học'}
          >
            <Flame fill="#ff9d37" color="#ff8422" size={21} />
            {data.calendar.streak}<span>ngày</span>
          </a>
          <div class="audio"><Sound /></div>
          <a class="avatar" href="/account" aria-label="Tài khoản">
            {#if data.user.isAnonymous}<UserRound size={22} />{:else}{data.user.name
                .slice(0, 1)
                .toUpperCase()}{/if}
          </a>
        </div>
      </header>
      <main id="main">
        {#key data.pathname}<div class="view">{@render children()}</div>{/key}
      </main>
    </div>
  </div>
  <dialog bind:this={search} aria-label="Tìm khóa học">
    <div class="between">
      <h2>Tìm khóa học</h2>
      <button class="icon" aria-label="Đóng" onclick={() => search?.close()}>
        <X size={19} />
      </button>
    </div>
    <input
      class="field"
      aria-label="Nhập tên khóa, môn hoặc bài học"
      placeholder="Tên khóa, môn hoặc bài học"
      bind:value={query}
    />
    {#each results as c}
      <a class="result" href={'/courses/' + c.id} onclick={() => search?.close()}>
        <BookOpen size={18} />{c.title}<ArrowRight size={16} />
      </a>
    {:else}<p class="sub">Không tìm thấy khóa học phù hợp.</p>{/each}
  </dialog>
{/if}

<style>
  .shell {
    --side: clamp(222px, 18.5vw, 264px);
    --pad: clamp(22px, 3.1vw, 54px);
    --width: 1160px;
  }
  .skip {
    position: absolute;
    left: 20px;
    top: -100px;
    background: white;
    padding: 12px;
    z-index: 20;
  }
  .skip:focus {
    top: 10px;
  }
  aside {
    width: var(--side);
    inset: 0 auto 0 0;
    position: fixed;
    background: #fff;
    border-right: 1px solid var(--edge);
    padding: 22px 18px 26px;
    display: flex;
    flex-direction: column;
    z-index: 10;
    overflow-y: auto;
  }
  .wordmark {
    display: flex;
    align-items: center;
    gap: 10px;
    font: 1000 25px/1 var(--display);
    letter-spacing: -1px;
    margin-left: 10px;
  }
  .wordmark b {
    font-weight: 1000;
    color: var(--primary);
  }
  nav {
    margin: 38px 0 24px;
    display: grid;
    gap: 7px;
  }
  nav a,
  .profile {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 17px;
    border-radius: 14px;
    font-size: 15px;
    color: #616984;
    font-weight: 500;
  }
  nav a:hover,
  .profile:hover {
    background: #f7f6fe;
  }
  nav a[aria-current] {
    color: #5c46db;
    background: #efedff;
    font-weight: 700;
  }
  nav hr {
    margin: 14px 10px;
    border: 0;
    border-top: 1px solid var(--edge);
  }
  .grow {
    flex: 1;
  }
  .invite {
    background: #f2efff;
    text-align: center;
    border-radius: 18px;
    position: relative;
    padding: 43px 13px 18px;
    margin: 63px 2px 0;
  }
  .wave {
    width: 123px;
    left: 50%;
    position: absolute;
    top: -63px;
    transform: translateX(-50%);
  }
  .invite h3 {
    font-size: 17px;
  }
  .invite p {
    font-size: 12.5px;
    margin: 7px 0 15px;
    color: #606689;
  }
  .invite .btn {
    min-height: 40px;
    padding: 8px 14px;
    font-size: 13px;
    width: 100%;
  }
  .profile span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }
  .workspace {
    margin-left: var(--side);
  }
  header {
    background: white;
    border-bottom: 1px solid var(--edge);
    padding: 0 var(--pad);
  }
  .toolbar {
    height: 80px;
    display: flex;
    align-items: center;
    gap: 16px;
    margin: auto;
    max-width: var(--width);
  }
  .search {
    display: flex;
    align-items: center;
    gap: 10px;
    border-radius: 13px;
    background: #f6f7fb;
    padding: 11px 14px;
    max-width: 375px;
    width: 45%;
    font-size: 13px;
    color: #727992;
  }
  .search:hover {
    background: #f0effc;
  }
  kbd {
    margin-left: auto;
    border: 1px solid #e3e4ea;
    background: white;
    font: 12px 'Be Vietnam Pro';
    padding: 2px 6px;
    border-radius: 6px;
  }
  .streak {
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
    color: #a84d08;
    background: #fff4df;
    border-radius: 20px;
    padding: 8px 13px;
    font-size: 13px;
  }
  .avatar {
    display: grid;
    place-items: center;
    border-radius: 50%;
    height: 41px;
    width: 41px;
    color: #624cda;
    background: #e5e1ff;
    font-weight: 700;
  }
  main {
    max-width: calc(var(--width) + 2 * var(--pad));
    padding: 31px var(--pad) 58px;
    margin: auto;
  }
  .view {
    animation: enter 0.32s ease-out;
  }
  dialog input {
    margin: 20px 0 8px;
  }
  .result {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 13px 8px;
    border-bottom: 1px solid var(--edge);
    font-weight: 500;
  }
  .result:hover {
    background: var(--accent);
  }
  .result :global(svg:last-child) {
    margin-left: auto;
  }
  .mobile,
  .veil {
    display: none;
  }
  @media (max-width: 970px) {
    .workspace {
      margin-left: 0;
    }
    .mobile {
      display: inline-flex;
    }
    .wordmark.mobile {
      font-size: 21px;
      gap: 7px;
      margin-left: 0;
    }
    aside {
      transform: translateX(-103%);
      visibility: hidden;
      transition: 0.24s;
      width: min(300px, 90vw);
    }
    aside.open {
      visibility: visible;
      transform: none;
    }
    .veil {
      display: block;
      position: fixed;
      inset: 0;
      background: #19143266;
      z-index: 9;
    }
    .toolbar {
      height: 68px;
      gap: 12px;
    }
    .search {
      margin-left: auto;
    }
    .toolbar .grow {
      display: none;
    }
    main {
      padding-top: 24px;
    }
  }
  @media (max-width: 720px) {
    .shell {
      --pad: 17px;
    }
    .search {
      width: 40px;
      height: 40px;
      justify-content: center;
      padding: 0;
    }
    .search span,
    kbd,
    .streak span {
      display: none;
    }
    .streak {
      padding: 8px;
    }
    .toolbar {
      gap: 8px;
    }
    .audio {
      display: none;
    }
  }
  @media (max-width: 410px) {
    .wordmark.mobile img {
      display: none;
    }
    .avatar,
    .search,
    .icon.mobile {
      width: 35px;
      height: 35px;
    }
    .toolbar {
      gap: 6px;
    }
    .wordmark.mobile {
      font-size: 19px;
    }
  }
</style>
