const parameters=new URLSearchParams(location.hash.slice(1));
const attempt=parameters.get('attempt'),success=parameters.get('success')==='1';
history.replaceState(null,'',location.pathname);
document.querySelector('#auth-result').textContent=success?'Đã đăng nhập. Bạn có thể quay lại cửa sổ BugGO đang chơi.':'Đăng nhập chưa hoàn tất. Hãy quay lại BugGO để thử lại.';
if(/^[a-f0-9]{64}$/.test(attempt??'')){
 const message={type:'buggo:google-complete',attempt,success};
 try{window.opener?.postMessage(message,location.origin);}catch{}
 try{const channel=new BroadcastChannel('buggo-google-'+attempt);channel.postMessage(message);channel.close();}catch{}
 setTimeout(()=>window.close(),150);
}
document.querySelector('#auth-close').addEventListener('click',()=>window.close());
