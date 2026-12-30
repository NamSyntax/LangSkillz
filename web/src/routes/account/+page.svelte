<script lang="ts">
  import type { PageProps } from './$types';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Eye from '@lucide/svelte/icons/eye';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import LogOut from '@lucide/svelte/icons/log-out';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import Mail from '@lucide/svelte/icons/mail';
  import Companion from '../../lib/ui/Companion.svelte';
  let { data }: PageProps = $props();
  let signup = $state(false),
    busy = $state(false),
    reveal = $state(false);
  let email = $state(''),
    password = $state(''),
    name = $state(''),
    message = $state('');
  async function auth(route: string, body: Record<string, unknown>) {
    if (busy) return;
    busy = true;
    message = '';
    try {
      const res = await fetch('/api/auth/' + route, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
      });
      const result = await res.json();
      if (!res.ok) {
        if (res.status === 429) message = 'Bạn đã thử nhiều lần. Hãy đợi một chút rồi thử lại.';
        else if (route === 'sign-up/email')
          message =
            'Không thể tạo tài khoản. Kiểm tra email hoặc thử đăng nhập nếu bạn đã đăng ký.';
        else if (route === 'sign-in/email') message = 'Email hoặc mật khẩu chưa chính xác.';
        else message = 'Chưa thể thực hiện thao tác này.';
        return;
      }
      if (route === 'sign-in/social' && result.url) location.assign(result.url);
      else location.assign('/');
    } catch {
      message = 'Không thể kết nối. Hãy thử lại.';
    } finally {
      busy = false;
    }
  }
  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (signup && !name.trim()) {
      message = 'Nhập tên của bạn.';
      return;
    }
    void auth(signup ? 'sign-up/email' : 'sign-in/email', {
      email: email.trim(),
      password,
      ...(signup ? { name: name.trim() } : {})
    });
  }
</script>

<svelte:head><title>Tài khoản · LearnSkillz</title></svelte:head>
<section class="panel account">
  <div class="illustration">
    <div><Companion mood={data.user.isAnonymous ? 'fly' : 'yes'} /></div>
    <h2>Học theo nhịp của bạn</h2>
    <p>Lưu bài đang học, xem lại lỗi sai và trở lại khi đến ngày ôn.</p>
  </div>
  <div class="content">
    {#if data.user.isAnonymous}
      <h1>{signup ? 'Tạo tài khoản' : 'Chào mừng trở lại!'}</h1>
      <p class="sub">
        {signup
          ? 'Tiến độ học thử sẽ được chuyển vào tài khoản mới.'
          : 'Đăng nhập để tiếp tục với tài khoản của bạn.'}
      </p>
      <form onsubmit={submit}>
        {#if signup}<label>
            Tên hiển thị<input
              class="field"
              name="name"
              bind:value={name}
              autocomplete="name"
              maxlength="60"
              required
            />
          </label>{/if}
        <label>
          Email<input
            class="field"
            type="email"
            name="email"
            autocomplete="email"
            maxlength="254"
            bind:value={email}
            placeholder="ban@example.com"
            required
          />
        </label>
        <label>
          Mật khẩu
          <span class="password">
            <input
              class="field"
              type={reveal ? 'text' : 'password'}
              name="password"
              bind:value={password}
              autocomplete={signup ? 'new-password' : 'current-password'}
              minlength="8"
              maxlength="128"
              placeholder="Ít nhất 8 ký tự"
              required
            />
            <button
              type="button"
              aria-label={reveal ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onclick={() => (reveal = !reveal)}
            >
              {#if reveal}<EyeOff size={19} />{:else}<Eye size={19} />{/if}
            </button>
          </span>
        </label>
        <button class="btn" disabled={busy}>
          {busy ? 'Đang xử lý…' : signup ? 'Tạo tài khoản' : 'Đăng nhập'}
          <ArrowRight size={17} />
        </button>
        {#if data.oidcEnabled}
          <button
            class="btn secondary"
            type="button"
            disabled={busy}
            onclick={() =>
              auth('sign-in/social', { provider: 'oidc', callbackURL: '/', disableRedirect: true })}
          >
            Đăng nhập qua tổ chức
          </button>
        {/if}
      </form>
      <p class="switch">
        {signup ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
        <button
          class="link"
          onclick={() => {
            signup = !signup;
            message = '';
            password = '';
            reveal = false;
          }}
        >
          {signup ? 'Đăng nhập' : 'Đăng ký miễn phí'}
        </button>
      </p>
      {#if !signup && data.courses.some((c) => c.joined)}<p class="sub">
          Khi đăng nhập, tiến độ khách trên thiết bị sẽ không được gộp vào tài khoản có sẵn. Hãy
          đăng ký mới nếu muốn giữ tiến độ này.
        </p>{/if}
    {:else}
      <h1>{data.user.name}</h1>
      <p class="row sub"><Mail size={17} />{data.user.email}</p>
      <p class="row sub">
        <BookOpen size={17} />{data.courses.filter((c) => c.joined).length} khóa đang tham gia
      </p>
      <div class="section between">
        <a class="btn" href="/library">Khóa của tôi</a>
        <button class="link" disabled={busy} onclick={() => auth('sign-out', {})}>
          <LogOut size={17} />Đăng xuất
        </button>
      </div>
    {/if}
    {#if message}<p class="warning" role="alert">{message}</p>{/if}
  </div>
</section>

<style>
  .account {
    display: grid;
    grid-template-columns: 0.92fr 1.15fr;
    overflow: hidden;
    max-width: 940px;
    margin: 4vh auto;
    overflow-wrap: anywhere;
  }
  .illustration {
    padding: 46px 30px;
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: radial-gradient(circle at 70% 15%, #b9aff8, transparent 65%), #6351db;
    color: #fff;
  }
  .illustration div {
    width: 85%;
    margin-bottom: 17px;
  }
  .illustration p {
    max-width: 290px;
    margin: 10px 0;
  }
  .content {
    padding: clamp(28px, 3.2vw, 50px);
    min-width: 0;
    align-self: center;
  }
  form {
    display: grid;
    gap: 18px;
    margin: 26px 0;
  }
  label {
    display: grid;
    gap: 7px;
    font-weight: 500;
  }
  .password {
    position: relative;
  }
  .password input {
    padding-right: 45px;
  }
  .password button {
    position: absolute;
    right: 0;
    top: 0;
    height: 100%;
    width: 46px;
    color: var(--sub);
  }
  .switch {
    text-align: center;
  }
  .warning {
    margin-top: 12px;
  }
  .content .sub {
    font-size: 13px;
  }
  @media (max-width: 740px) {
    .account {
      grid-template-columns: 1fr;
      margin: 0;
    }
    .illustration {
      padding: 12px;
    }
    .illustration div {
      margin: 0;
      width: 123px;
    }
    .illustration h2,
    .illustration p {
      display: none;
    }
    .content {
      padding: 24px 20px;
    }
    .between {
      flex-wrap: wrap;
    }
  }
</style>
