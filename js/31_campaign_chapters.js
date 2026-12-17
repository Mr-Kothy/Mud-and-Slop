// Texty a pravidla kapitol kampaně (nové krajiny, přesunuté památky, odemykání staveb).
(function(){


function chapter(i,title,summary,letter,tool){
 missions[i][0]=title;missions[i][1]=summary;missionLetters[i]=letter;if(tool)missions[i][4]=tool;
}
chapter(0,'Králův list · Úrodná pláň','Založ osadu a rozjeď výrobu chleba.','Na úrodné pláni je místa dost. Napoj palác a sklad na cestu, potom založ hospodářství s obilným polem. Zrno putuje do mlýna a mouka do pekárny. V sýpce drž zásobu na zimu.','bakery');
chapter(4,'Přístaviště u jezera','Zásob město rybami ze zdejšího jezera.','Jezero nemá spojení s okolním světem, takže tu nečekej obchodní lodě. Postav rybárnu u břehu a napoj ji na město. Ryby můžeš zpracovat v udírně.','fisher');
chapter(5,'Hlína a oheň · Mokřady','Přiveď jíl k hrnčířům a vyzkoušej kupecké bydlení.','Na mokré půdě založ jílovou jámu a napoj ji na hrnčírnu. Po dosažení 100 obyvatel můžeš u paláce založit kupecké sídlo. Nestačí ho postavit: potřebuje přístup k zásobám, aby se v něm někdo usadil.');
chapter(9,'Město poutníků','Dokonči Katedrálu a zajisti zásoby pro město.','Král chce v novém městě Katedrálu. Začni kostelem a skriptoriem, buduj duchovní péči a připrav nářadí, nábytek, barvené sukno i šperky. Podmínky každé fáze najdeš v detailu stavby.','church');
chapter(10,'Pevnost v horském průsmyku','Zabezpeč průsmyk a dokonči Velký hrad.','V průsmyku je málo rovné půdy. Nech místo pro hrad a rozjeď těžbu kamene. Založ kasárna a zbrojírnu, posiluj posádku a udržuj zásobu jídla.','barracks');
chapter(11,'Koruna pohraničí','Osídli šlechtická sídla a dokonči Královský palác.','Postav Královský palác a přilákej šlechtice. Král uznává hrad i katedrálu jako hotové úkoly předchozích kapitol: na této mapě je znovu stavět nemusíš. Pro palác ale pořád potřebuješ špitál, rychtu, zásoby luxusního zboží a obydlená sídla.');
campaignStandards[5]=['Obyvatelé v kupeckých a šlechtických sídlech','nobles',1];
CAMPAIGN_UNLOCK[10]=CAMPAIGN_UNLOCK[10].filter(id=>id!=='manorM'&&id!=='cathedral');
CAMPAIGN_UNLOCK[5].push('manorM');
CAMPAIGN_UNLOCK[9]=CAMPAIGN_UNLOCK[9].filter(id=>id!=='castle');
CAMPAIGN_UNLOCK[9].push('cathedral');CAMPAIGN_UNLOCK[10].push('castle');
MISSION_MONUMENTS[9]=['cathedral'];MISSION_MONUMENTS[10]=['castle'];MISSION_MONUMENTS[11]=['royalpalace'];
for(const [phase,index] of [[0,0],[2,0]]){
 const req=MONUMENTS.royalpalace.phases[phase].reqs[index],test=req[1];
 req[1]=()=> (missionId===11&&!editorMode)||test();
 req[0]+=' (ve finále kampaně uznáno)';
}
})();
