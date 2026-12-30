from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=['--no-sandbox'])
    for width,file in [(390,'Destinos_da_Costa_v22.html'),(1366,'index.html')]:
        page=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
        page.set_default_timeout(3000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.route('https://**',lambda route: route.abort())
        page.goto(Path(file).resolve().as_uri())
        page.fill('#name','Costa 0')
        page.fill('#birth','1992-03-12')
        page.select_option('#city','buzios')
        page.click('#form button[type=submit]')
        assert not errors,errors
        page.select_option('#pace','fast')
        result=page.evaluate("""()=>{
          const click=id=>document.getElementById(id).click();
          const saved=()=>JSON.parse(localStorage.getItem('destinos-da-costa-v201'));
          let groups=0,battles=0,memories=0,seasons=0,reads=0;
          const q=s=>document.querySelector(s);
          for(;reads<2000&&q('#next-chapter');reads++){
            if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+reads);
            if(q('.season-intro'))seasons++;
            if(q('.memory-note'))memories++;
            if(q('.episode-scenes')){
              if(!groups++){
                const original=saved().eventId;
                click('prev-chapter');click('next-chapter');
                if(saved().eventId!==original)throw Error('Voltar');
                click('load');
                if(saved().eventId!==original||q('#pace').value!=='fast'||!q('.episode-scenes'))throw Error('Retomar');
                const legacy=saved();delete legacy.pace;
                localStorage.setItem('destinos-da-costa-v201',JSON.stringify(legacy));
                click('load');
                if(q('#pace').value!=='balanced')throw Error('Legado');
                q('#pace').value='fast';q('#pace').dispatchEvent(new Event('change'));
              }
            }
            click('next-chapter');
            if(saved().step>0)battles++;
          }
          return {groups,battles,memories,seasons,reads,finished:saved().finished};
        }""")
        print(width,result,errors[:2])
        assert not errors and result['finished'] and result['groups'] and result['battles'] and result['memories']
        page.close()
    browser.close()
