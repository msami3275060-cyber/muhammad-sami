(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  $('#year').textContent = new Date().getFullYear();

  // Rotating service headline
  const roles = ['Meta Ads', 'Lead Generation', 'WordPress Design', 'Digital Marketing'];
  const roleEl = $('#rotatingRole'); let roleIndex = 0;
  if (roleEl) setInterval(() => { roleEl.classList.add('fade-out'); setTimeout(() => { roleIndex=(roleIndex+1)%roles.length; roleEl.textContent=roles[roleIndex]; roleEl.classList.remove('fade-out'); },220); },2200);

  // Mobile navigation
  const menuButton=$('.menu-toggle'), nav=$('.nav-links');
  menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.innerHTML=open?'<i class="fa-solid fa-xmark"></i>':'<i class="fa-solid fa-bars"></i>';});
  $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.innerHTML='<i class="fa-solid fa-bars"></i>'; }));

  // Scroll progress and active section tracking
  const progress=$('#scrollProgress');
  const updateScroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';};
  addEventListener('scroll',updateScroll,{passive:true}); updateScroll();
  const sections=$$('main section[id]');
  const activeObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('.nav-links a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(s=>activeObserver.observe(s));

  // Reveal-on-scroll observer (fallback if GSAP is unavailable)
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target);}}),{threshold:.12});
  $$('.reveal').forEach(el=>revealObserver.observe(el));

  // GSAP enhancements: staggered reveal, image parallax and service card motion
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    $$('.service-card,.cert-card,.work-card').forEach((el,i)=>gsap.fromTo(el,{y:35,opacity:0},{y:0,opacity:1,duration:.75,delay:(i%4)*.08,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
    gsap.to('.hero-visual',{y:22,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.utils.toArray('.about-image').forEach(el=>gsap.fromTo(el,{y:25},{y:-20,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}}));
  }

  // Custom cursor and magnetic buttons on desktop
  const dot=$('.cursor-dot'),ring=$('.cursor-ring'); let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  if(matchMedia('(pointer:fine)').matches){addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
    const follow=()=>{rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(follow);};follow();
    $$('a,button,.lightbox-image,.service-card,.work-card').forEach(el=>{el.addEventListener('mouseenter',()=>ring.classList.add('hover'));el.addEventListener('mouseleave',()=>ring.classList.remove('hover'));});
    $$('.magnetic').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;el.style.transform=`translate(${x*.12}px,${y*.18}px)`;});el.addEventListener('mouseleave',()=>el.style.transform='');});
  }

  // Click-to-expand image lightbox
  const lightbox=$('#lightbox'), lightboxImg=$('img',lightbox), lightboxCaption=$('p',lightbox);
  $$('.lightbox-image').forEach(img=>img.addEventListener('click',()=>{lightboxImg.src=img.src;lightboxImg.alt=img.alt;lightboxCaption.textContent=img.dataset.caption||img.alt;lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}));
  const closeLightbox=()=>{lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');document.body.style.overflow='';};
  $('.lightbox-close').addEventListener('click',closeLightbox);lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox();});addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox();});

  // Contact form validation; FormSubmit delivers the enquiry to Sami's email after first-time activation.
  $('#contactForm').addEventListener('submit',e=>{if(!e.currentTarget.reportValidity())e.preventDefault();});
})();

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const submitButton = contactForm.querySelector(
            'button[type="submit"]'
        );
        const formNote = contactForm.querySelector(".form-note");

        const formData = {
            name: document.getElementById("visitorName").value,
            email: document.getElementById("visitorEmail").value,
            service: document.getElementById("projectType").value,
            message: document.getElementById("visitorMessage").value
        };

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        try {
            const response = await fetch(
                "http://localhost:5000/api/contact",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Something went wrong");
            }

            formNote.textContent = "Message sent successfully!";
            contactForm.reset();

        } catch (error) {
            formNote.textContent = "Error: " + error.message;
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML =
                'Send Enquiry <i class="fa-solid fa-paper-plane"></i>';
        }
    });
}
