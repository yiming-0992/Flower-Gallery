  let deadline=Date.now()+16000
  while(!$('media-'+i+'-0')?.dataset.ready&&Date.now()<deadline)await delay(60)
