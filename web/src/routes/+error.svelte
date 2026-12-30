<script lang="ts">
  import { page } from '$app/state';
  import Companion from '../lib/ui/Companion.svelte';
</script>

<svelte:head><title>LearnSkillz · {page.status}</title></svelte:head>
<div class="panel empty">
  <div style="width:165px"><Companion mood="no" /></div>
  <h1>{page.status === 404 ? 'Không tìm thấy trang' : 'Chưa thể mở trang'}</h1>
  <p>
    {page.status === 404
      ? 'Đường dẫn có thể đã thay đổi.'
      : 'Vui lòng tải lại hoặc thử sau ít phút.'}
  </p>
  <a href="/" class="btn" data-sveltekit-reload>Về trang chủ</a>
</div>
