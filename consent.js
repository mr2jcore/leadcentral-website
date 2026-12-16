import * as CookieConsent from '/assets/cookieconsent.esm.js';

let loaded = false;
function syncConsent() {
  const analytics = CookieConsent.acceptedCategory('analytics');
  const marketing = CookieConsent.acceptedCategory('marketing');
  const grant = value => value ? 'granted' : 'denied';
  window.gtag('consent', 'update', {
    analytics_storage: grant(analytics),
    ad_storage: grant(marketing),
    ad_user_data: grant(marketing),
    ad_personalization: grant(marketing)
  });
  window.dataLayer.push({event:'leadcentral_consent_update', analytics_consent:analytics, marketing_consent:marketing});
  // Currently the container has only an Analytics destination. Load only with analytics consent.
  if (analytics && !loaded) {
    loaded = true;
    window.gtag('js', new Date());
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5V876WB5';
    document.head.appendChild(script);
  }
}
CookieConsent.run({
  mode:'opt-in',
  cookie:{name:'lc_consent',expiresAfterDays:182,path:'/',sameSite:'Lax',secure:true},
  guiOptions:{
    consentModal:{layout:'box',position:'bottom right',equalWeightButtons:true,flipButtons:false},
    preferencesModal:{layout:'box',equalWeightButtons:true,flipButtons:false}
  },
  categories:{
    necessary:{enabled:true,readOnly:true},
    analytics:{autoClear:{cookies:[{name:/^_ga/},{name:'_gid'},{name:'_gat'}]}},
    marketing:{autoClear:{cookies:[{name:/^_gcl/},{name:'_fbp'},{name:'_fbc'}]}}
  },
  onConsent:syncConsent,
  onChange:({changedCategories})=>{
    if (loaded && changedCategories.includes('analytics') && !CookieConsent.acceptedCategory('analytics')) {
      // Reload without loading GTM; cookie choices have already been saved.
      location.reload();
      return;
    }
    syncConsent();
  },
  language:{default:'en',translations:{en:{
    consentModal:{
      title:'Your privacy choices',
      description:'We use necessary technologies to operate this website. With your permission, we also use analytics to understand visits and marketing technologies to measure and improve advertising. You can change your choices at any time.',
      acceptAllBtn:'Accept all',
      acceptNecessaryBtn:'Reject all',
      showPreferencesBtn:'Manage preferences'
    },
    preferencesModal:{
      title:'Cookie preferences',
      acceptAllBtn:'Accept all',
      acceptNecessaryBtn:'Reject all',
      savePreferencesBtn:'Save preferences',
      closeIconLabel:'Close preferences',
      sections:[
        {title:'Your choices',description:'Optional categories are off unless you enable them. Your choice is remembered for six months. You can reopen this panel using Cookie settings in the footer.'},
        {title:'Necessary',description:'Stores your cookie choices and supports essential website functions.',linkedCategory:'necessary'},
        {title:'Analytics',description:'Google Analytics measures page visits and website interactions to help Leadcentral improve the website. Google Analytics may set _ga cookies, which can persist for up to two years.',linkedCategory:'analytics'},
        {title:'Marketing',description:'Allows advertising measurement and personalization when advertising tags are configured. No marketing tags are currently installed.',linkedCategory:'marketing'}
      ]
    }
  }}}
});
