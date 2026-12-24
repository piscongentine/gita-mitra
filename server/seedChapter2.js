require("dotenv").config();

const mongoose = require("mongoose");
const Shloka = require("./models/Shloka");

/*
====================================================
BHAGAVAD GITA - CHAPTER 2
SANSKRIT + HINDI + ENGLISH
====================================================

Sanskrit:
Read from seed/chapter2-sanskrit.json.

This script:
1. Finds all 72 Chapter 2 verses
2. Keeps Sanskrit unchanged
3. Keeps transliteration unchanged
4. Adds Hindi meaning
5. Adds English meaning
6. Updates the same MongoDB documents
*/

// Hindi meanings
const hindiMeanings = [
  "संजय ने कहा—करुणा से व्याकुल, आँसुओं से भरी आँखों वाले और शोक में डूबे हुए अर्जुन से भगवान श्रीकृष्ण ने ये शब्द कहे।",

  "श्रीभगवान ने कहा—हे अर्जुन! इस कठिन समय में तुम्हारे अंदर यह मोह और दुर्बलता कहाँ से आ गई? यह श्रेष्ठ पुरुषों के योग्य नहीं है और इससे सम्मान प्राप्त नहीं होगा।",

  "हे पार्थ! इस कायरता को अपने ऊपर हावी मत होने दो। हृदय की दुर्बलता को त्यागकर युद्ध के लिए खड़े हो जाओ।",

  "अर्जुन ने कहा—हे मधुसूदन! मैं युद्ध में भीष्म और द्रोण जैसे पूजनीय गुरुओं के विरुद्ध बाण कैसे चला सकता हूँ?",

  "ऐसे महान गुरुओं को मारकर प्राप्त धन और सुख से तो उनके द्वारा मिले साधारण भोजन पर जीवन बिताना भी अधिक अच्छा है।",

  "हम यह निश्चित रूप से नहीं जानते कि हमारे लिए क्या अच्छा है—उन्हें जीतना या उनके द्वारा हमें जीत लिया जाना।",

  "मेरा स्वभाव करुणा और मोह से दब गया है। मैं अपने कर्तव्य के विषय में भ्रमित हूँ। कृपया मुझे बताइए कि मेरे लिए क्या उचित है। मैं आपका शिष्य हूँ।",

  "मुझे ऐसा कोई उपाय दिखाई नहीं देता जो मेरे इंद्रियों को जलाने वाले इस शोक को दूर कर सके, चाहे मुझे पृथ्वी का समृद्ध राज्य मिल जाए या देवताओं जैसा राज्य।",

  "संजय ने कहा—ऐसा कहकर अर्जुन ने श्रीकृष्ण से कहा कि मैं युद्ध नहीं करूँगा और फिर शांत होकर रथ में बैठ गया।",

  "हे राजन्! दोनों सेनाओं के बीच शोक से व्याकुल अर्जुन से भगवान श्रीकृष्ण मुस्कुराते हुए बोले।",

  "श्रीभगवान ने कहा—तुम उन लोगों के लिए शोक कर रहे हो जिनके लिए शोक करना उचित नहीं है, फिर भी ज्ञान की बातें कर रहे हो। ज्ञानी व्यक्ति न जीवितों के लिए शोक करता है और न मृतकों के लिए।",

  "ऐसा कोई समय नहीं था जब मैं, तुम या ये सभी राजा अस्तित्व में नहीं थे और भविष्य में भी हमारा अस्तित्व समाप्त नहीं होगा।",

  "जैसे शरीर में रहने वाला जीव बाल्यावस्था से युवावस्था और वृद्धावस्था को प्राप्त करता है, वैसे ही मृत्यु के बाद दूसरे शरीर को प्राप्त करता है। धीर व्यक्ति इस परिवर्तन से विचलित नहीं होता।",

  "हे कुंतीपुत्र! इंद्रियों और विषयों के संपर्क से सुख-दुःख, गर्मी-सर्दी जैसी अनुभूतियाँ उत्पन्न होती हैं। वे आती-जाती रहती हैं, इसलिए उन्हें धैर्यपूर्वक सहन करो।",

  "हे श्रेष्ठ पुरुष! जो व्यक्ति सुख-दुःख से विचलित नहीं होता और दोनों में समान रहता है, वही अमरत्व प्राप्त करने के योग्य होता है।",

  "जो असत्य है उसका स्थायी अस्तित्व नहीं होता और जो सत्य है उसका कभी नाश नहीं होता। ज्ञानी लोग सत्य और असत्य के इस अंतर को समझते हैं।",

  "जो तत्व पूरे संसार में व्याप्त है और जिसका नाश नहीं किया जा सकता, उसे अविनाशी जानो। उस अविनाशी आत्मा को कोई नष्ट नहीं कर सकता।",

  "आत्मा का शरीर नष्ट होने वाला है, लेकिन शरीर में रहने वाली आत्मा नित्य और अविनाशी है। इसलिए अपने कर्तव्य के अनुसार युद्ध करो।",

  "जो आत्मा को मारने वाला या मारा जाने वाला समझता है, वह आत्मा के वास्तविक स्वरूप को नहीं जानता। आत्मा न मारती है और न मारी जाती है।",

  "आत्मा न कभी जन्म लेती है और न कभी मरती है। वह अजन्मा, नित्य, शाश्वत और पुरातन है। शरीर नष्ट होने पर भी आत्मा नष्ट नहीं होती।",

  "जो व्यक्ति आत्मा को अविनाशी, नित्य और अजन्मा जानता है, वह किसी को कैसे मार सकता है या किसी की हत्या कैसे करा सकता है?",

  "जिस प्रकार मनुष्य पुराने वस्त्र छोड़कर नए वस्त्र धारण करता है, उसी प्रकार आत्मा पुराने शरीर को छोड़कर नया शरीर धारण करती है।",

  "आत्मा को हथियार काट नहीं सकते, आग जला नहीं सकती, पानी भिगो नहीं सकता और वायु सुखा नहीं सकती।",

  "आत्मा को काटा, जलाया, भिगोया या सुखाया नहीं जा सकता। वह नित्य, सर्वव्यापी, स्थिर और सनातन है।",

  "आत्मा को इंद्रियों से देखा या समझा नहीं जा सकता। वह अव्यक्त, अकल्पनीय और अपरिवर्तनशील है। इसलिए उसके लिए शोक नहीं करना चाहिए।",

  "यदि तुम आत्मा को बार-बार जन्म लेने और मरने वाली मानते हो, तब भी तुम्हें उसके लिए शोक नहीं करना चाहिए।",

  "जिसका जन्म हुआ है उसकी मृत्यु निश्चित है और जिसकी मृत्यु हुई है उसका पुनर्जन्म निश्चित है। इसलिए इस अपरिहार्य परिवर्तन पर शोक करना उचित नहीं है।",

  "सभी प्राणी जन्म से पहले अव्यक्त होते हैं, जीवन में व्यक्त दिखाई देते हैं और मृत्यु के बाद फिर अव्यक्त हो जाते हैं।",

  "कुछ लोग आत्मा को आश्चर्य की तरह देखते हैं, कुछ उसके बारे में आश्चर्य से बोलते हैं और कुछ उसे सुनकर भी समझ नहीं पाते।",

  "हर शरीर में रहने वाली आत्मा अविनाशी है। इसलिए किसी भी प्राणी के लिए शोक करना उचित नहीं है।",

  "अपने क्षत्रिय धर्म को देखते हुए तुम्हें अपने कर्तव्य से पीछे नहीं हटना चाहिए। धर्म की रक्षा के लिए होने वाला युद्ध तुम्हारा कर्तव्य है।",

  "ऐसे धर्मयुद्ध का अवसर सौभाग्य से प्राप्त होता है। जो क्षत्रिय ऐसा युद्ध प्राप्त करते हैं, वे भाग्यशाली होते हैं।",

  "यदि तुम अपने धर्म के अनुसार युद्ध नहीं करोगे तो अपना कर्तव्य और सम्मान खो दोगे तथा पाप के भागी बनोगे।",

  "लोग लंबे समय तक तुम्हारी बदनामी की चर्चा करेंगे और सम्मानित व्यक्ति के लिए अपयश मृत्यु से भी अधिक दुखद होता है।",

  "जिन महान योद्धाओं ने तुम्हें सम्मान दिया है, वे सोचेंगे कि तुम भय के कारण युद्ध से पीछे हट गए।",

  "तुम्हारे शत्रु तुम्हारे बारे में अपमानजनक बातें कहेंगे और तुम्हारी क्षमता का मजाक उड़ाएँगे।",

  "यदि युद्ध में मारे गए तो स्वर्ग प्राप्त होगा और यदि विजयी हुए तो पृथ्वी का राज्य मिलेगा। इसलिए दृढ़ निश्चय करके युद्ध करो।",

  "सुख-दुःख, लाभ-हानि और जीत-हार को समान समझकर अपने कर्तव्य के लिए युद्ध करो।",

  "अब तक मैंने तुम्हें ज्ञान के दृष्टिकोण से समझाया है। अब कर्मयोग को सुनो, जिसके द्वारा कर्म करते हुए भी तुम कर्मबंधन से मुक्त हो सकते हो।",

  "कर्मयोग में किया गया प्रयास कभी व्यर्थ नहीं जाता और इसका थोड़ा-सा अभ्यास भी मनुष्य को बड़े भय से बचा सकता है।",

  "इस मार्ग पर चलने वाले व्यक्ति की बुद्धि एकाग्र और दृढ़ होती है, जबकि अनिश्चित बुद्धि वाले लोगों के विचार अनेक दिशाओं में बिखरे रहते हैं।",

  "अल्पज्ञानी लोग वेदों के आकर्षक शब्दों में उलझकर स्वर्ग, सुख और भोग प्राप्त करने को ही जीवन का सर्वोच्च लक्ष्य मानते हैं।",

  "ऐसे लोग जन्म और कर्म के फल से मिलने वाले भोगों तथा ऐश्वर्य की इच्छा करते हैं।",

  "जिन लोगों का मन भोग और ऐश्वर्य में आसक्त है, उनकी बुद्धि स्थिर और एकाग्र नहीं हो सकती।",

  "वेदों में मुख्य रूप से प्रकृति के तीन गुणों का वर्णन है। इन तीनों गुणों से ऊपर उठो और आत्मज्ञान में स्थिर रहो।",

  "जिस प्रकार चारों ओर जल से भरे होने पर छोटे जलाशय का उपयोग सीमित हो जाता है, उसी प्रकार सत्य को जानने वाले ज्ञानी के लिए कर्मकांडों का उद्देश्य सीमित रह जाता है।",

  "तुम्हारा अधिकार केवल कर्म करने में है, उसके फल पर नहीं। कर्म के फल को अपना उद्देश्य मत बनाओ और कर्म न करने में भी आसक्त मत हो।",

  "सफलता और असफलता को समान समझकर अपने कर्तव्य का पालन करो। ऐसी समता को ही योग कहा जाता है।",

  "फल की इच्छा से किया गया कर्म बुद्धियोग से बहुत नीचे है। इसलिए बुद्धि की शरण लो और कर्मफल की इच्छा छोड़ दो।",

  "योगयुक्त व्यक्ति अच्छे और बुरे दोनों कर्मफलों से ऊपर उठ जाता है। इसलिए योग में स्थित होकर कर्म करो।",

  "ज्ञानी व्यक्ति कर्म के फल का त्याग करके जन्म-मृत्यु के बंधन से मुक्त होकर उस अवस्था को प्राप्त करते हैं जहाँ दुःख नहीं रहता।",

  "जब तुम्हारी बुद्धि मोह के अंधकार से बाहर निकल जाएगी, तब तुम उन बातों के प्रति उदासीन हो जाओगे जिन्हें सुन चुके हो और जिन्हें आगे सुनना चाहते हो।",

  "जब अनेक विचारों से विचलित तुम्हारी बुद्धि स्थिर होकर आत्मा में स्थित हो जाएगी, तब तुम योग की वास्तविक अवस्था को प्राप्त करोगे।",

  "अर्जुन ने पूछा—हे केशव! स्थिर बुद्धि वाले व्यक्ति की पहचान क्या है? वह कैसे बोलता है, कैसे बैठता है और कैसे चलता है?",

  "श्रीभगवान ने कहा—जब मनुष्य मन में उठने वाली सभी इच्छाओं को छोड़कर अपने भीतर के आत्मस्वरूप में संतुष्ट रहता है, तब उसे स्थिर बुद्धि वाला कहा जाता है।",

  "जो व्यक्ति दुःख में विचलित नहीं होता, सुख में अत्यधिक प्रसन्न नहीं होता और आसक्ति, भय तथा क्रोध से मुक्त रहता है, उसकी बुद्धि स्थिर है।",

  "जो व्यक्ति शुभ और अशुभ दोनों परिस्थितियों में समान रहता है, न अत्यधिक प्रसन्न होता है और न द्वेष करता है, उसकी बुद्धि स्थिर है।",

  "जिस प्रकार कछुआ अपने अंगों को भीतर खींच लेता है, उसी प्रकार जो व्यक्ति अपनी इंद्रियों को विषयों से हटा लेता है उसकी बुद्धि स्थिर होती है।",

  "इंद्रियों के विषयों से दूर रहने पर उनका बाहरी प्रभाव कम हो जाता है, लेकिन उनके प्रति आकर्षण बना रह सकता है। परम सत्य का अनुभव होने पर वह आकर्षण भी समाप्त हो जाता है।",

  "हे अर्जुन! इंद्रियाँ इतनी शक्तिशाली होती हैं कि वे प्रयास करने वाले ज्ञानी व्यक्ति के मन को भी अपनी ओर खींच सकती हैं।",

  "सभी इंद्रियों को नियंत्रित करके और अपना मन मुझमें लगाकर योग में स्थित रहो।",

  "विषयों का लगातार चिंतन करने से उनमें आसक्ति पैदा होती है। आसक्ति से इच्छा और इच्छा से क्रोध उत्पन्न होता है।",

  "क्रोध से मोह उत्पन्न होता है, मोह से स्मृति भ्रमित होती है, स्मृति के भ्रम से बुद्धि नष्ट होती है और बुद्धि के नष्ट होने पर मनुष्य का पतन हो जाता है।",

  "जो व्यक्ति अपनी इंद्रियों को नियंत्रित रखते हुए आसक्ति और द्वेष से मुक्त होकर विषयों का व्यवहार करता है, वह मन की शांति प्राप्त करता है।",

  "मन की शांति प्राप्त होने पर उसके सभी दुःख समाप्त होने लगते हैं और उसकी बुद्धि शीघ्र ही स्थिर हो जाती है।",

  "जिस व्यक्ति का मन और इंद्रियाँ नियंत्रित नहीं हैं, उसकी बुद्धि स्थिर नहीं हो सकती। बिना स्थिर बुद्धि के ध्यान नहीं हो सकता और बिना ध्यान के शांति नहीं मिलती।",

  "जिस प्रकार तेज हवा नाव को उसके मार्ग से भटका देती है, उसी प्रकार इंद्रियों के पीछे चलने वाली एक भी इंद्रिय मनुष्य की बुद्धि को भटका सकती है।",

  "इसलिए हे महाबाहु! जिसकी सभी इंद्रियाँ विषयों से नियंत्रित हैं, उसकी बुद्धि स्थिर होती है।",

  "जो अवस्था सामान्य लोगों के लिए रात के समान है, उसमें आत्मसंयमी व्यक्ति जागता है; और जिस भौतिक आकर्षण में सामान्य लोग जागते हैं, वह ज्ञानी के लिए रात के समान है।",

  "जिस प्रकार अनेक नदियाँ समुद्र में मिलती रहती हैं फिर भी समुद्र अपनी सीमा नहीं छोड़ता, उसी प्रकार जिसके मन में इच्छाएँ आती रहें लेकिन वह विचलित न हो, वही शांति प्राप्त करता है।",

  "जो व्यक्ति सभी इच्छाओं को त्यागकर बिना अहंकार और ममता के जीवन जीता है तथा किसी वस्तु को अपना नहीं मानता, वही वास्तविक शांति प्राप्त करता है।",

  "हे पार्थ! यही ब्रह्म की स्थिति है। इसे प्राप्त करने वाला व्यक्ति मोह में नहीं पड़ता। जीवन के अंतिम समय में भी इस स्थिति में स्थित रहने वाला व्यक्ति परम सत्य को प्राप्त करता है।"
];


// English meanings
const englishMeanings = [
  "Sanjaya said—Lord Krishna spoke these words to Arjuna, who was overwhelmed with compassion, his eyes filled with tears and his heart consumed by sorrow.",

  "The Supreme Lord said—Arjuna, from where has this weakness and confusion come upon you at this critical moment? It is not worthy of a noble person and will not lead to honor.",

  "O Partha, do not give in to this weakness. Give up this smallness of heart and rise up to perform your duty.",

  "Arjuna said—O Madhusudana, how can I fight against and shoot arrows at revered teachers such as Bhishma and Drona?",

  "It would be better to live on humble food received from such respected teachers than to kill them and enjoy wealth and pleasures gained through their blood.",

  "We do not know what is better for us—whether to conquer them or to be conquered by them. The people we do not wish to kill are standing before us.",

  "My nature is overwhelmed by compassion and confusion. I am unable to understand my duty. Please tell me clearly what is best for me. I am Your disciple and have surrendered to You.",

  "I cannot see any way to remove this sorrow that is burning my senses, even if I were to obtain a prosperous kingdom on earth or even sovereignty among the gods.",

  "Sanjaya said—Having spoken thus, Arjuna told Krishna that he would not fight and then became silent and sat down in the middle of the battlefield.",

  "O King, Lord Krishna then smiled and spoke to Arjuna, who was overwhelmed with sorrow between the two armies.",

  "The Supreme Lord said—You are grieving for those who should not be grieved for, yet you speak words of wisdom. The wise grieve neither for the living nor for the dead.",

  "Never was there a time when I did not exist, nor you, nor these kings; nor shall any of us cease to exist in the future.",

  "Just as the embodied soul passes from childhood to youth and old age, it similarly passes into another body after death. A wise person is not disturbed by this change.",

  "The contact between the senses and their objects produces experiences of pleasure and pain, heat and cold. They come and go, so endure them patiently.",

  "The person who remains steady in happiness and distress and is not disturbed by either is fit for immortality.",

  "The unreal has no permanent existence, while the real never ceases to exist. The wise understand the distinction between the real and the unreal.",

  "Know that which pervades the entire universe to be indestructible. No one can destroy the imperishable soul.",

  "The body is temporary and destined to perish, but the soul dwelling within it is eternal and indestructible. Therefore perform your duty.",

  "One who thinks that the soul kills or is killed does not understand its true nature. The soul neither kills nor is killed.",

  "The soul is never born and never dies. It is unborn, eternal, everlasting and ancient. It is not destroyed when the body is destroyed.",

  "O Partha, one who knows the soul to be eternal, unborn and indestructible cannot think that anyone can kill or be killed.",

  "Just as a person discards old clothes and puts on new ones, the soul discards old bodies and enters new ones.",

  "Weapons cannot cut the soul, fire cannot burn it, water cannot wet it and wind cannot dry it.",

  "The soul cannot be cut, burned, wetted or dried. It is eternal, all-pervading, stable and everlasting.",

  "The soul cannot be perceived by the senses. It is unmanifest, inconceivable and unchanging. Therefore one should not grieve for it.",

  "Even if you believe that the soul is repeatedly born and dies, you still should not grieve for it.",

  "For one who is born, death is certain, and for one who dies, rebirth is certain. Therefore you should not grieve over what is unavoidable.",

  "All beings are unmanifest before birth, become manifest during life and return to an unmanifest state after death. Why should one grieve over this?",

  "Some people see the soul as wonderful, some speak of it with wonder, and others hear about it but still cannot understand it.",

  "The soul dwelling in every body is eternal and indestructible. Therefore one should not grieve for any living being.",

  "Considering your duty as a warrior, you should not turn away from your responsibility. Fighting for righteousness is your duty.",

  "Fortunate are the warriors who receive the opportunity to fight such a righteous battle.",

  "If you refuse to perform your duty and do not fight, you will lose your honor and become responsible for wrongdoing.",

  "People will speak about your dishonor for a long time, and for a respected person dishonor is worse than death.",

  "The great warriors who respected you will think that you withdrew from battle out of fear, and your reputation will decline in their eyes.",

  "Your enemies will speak insulting words about you and mock your abilities. What could be more painful than this?",

  "If you are killed in battle, you will attain heaven; if you win, you will enjoy the kingdom of earth. Therefore fight with determination.",

  "Treat pleasure and pain, gain and loss, and victory and defeat equally, and perform your duty. In this way you will not be bound by sin.",

  "So far I have explained this to you from the perspective of knowledge. Now listen to the path of action, by which you can become free from the bondage of action.",

  "No effort made on the path of selfless action is ever wasted, and even a little practice protects a person from great fear.",

  "A person following this path develops a focused and determined intellect, while the thoughts of an indecisive person become scattered in many directions.",

  "People with limited understanding become attracted to the attractive promises of the Vedas and consider heavenly pleasure and material enjoyment to be the highest goal.",

  "Such people desire pleasures, prosperity and the results of their actions and perform many rituals to obtain material happiness.",

  "Those whose minds are attached to pleasure and material prosperity cannot develop a steady and focused intellect.",

  "The Vedas describe the three modes of material nature. Rise above these three modes, become free from dualities and remain established in spiritual knowledge.",

  "Just as a small reservoir becomes unnecessary when water is available everywhere, the rituals of the Vedas become limited in purpose for one who knows the ultimate truth.",

  "You have a right to perform your duty, but you do not have a right to the fruits of your actions. Do not make the results your motive, and do not become attached to avoiding action.",

  "Perform your duty with an equal attitude toward success and failure. Such equanimity is called yoga.",

  "Action performed only for its fruits is inferior to action performed with wisdom. Therefore take refuge in wisdom and give up attachment to the fruits of action.",

  "A person established in yoga rises above both good and bad results of action. Therefore perform your actions while established in yoga.",

  "Wise people give up attachment to the fruits of action and become free from the bondage of birth and death, reaching a state beyond suffering.",

  "When your intellect crosses beyond the darkness of delusion, you will become indifferent to what you have heard and what you are yet to hear.",

  "When your intellect becomes steady and established in the Self, free from the confusion caused by many ideas, you will attain the state of yoga.",

  "Arjuna asked—O Keshava, what is the sign of a person whose wisdom is steady? How does such a person speak, sit and walk?",

  "The Supreme Lord said—When a person gives up all desires arising in the mind and remains satisfied in the Self alone, that person is said to have steady wisdom.",

  "One who is not disturbed by sorrow, does not become excessively excited by happiness, and is free from attachment, fear and anger has steady wisdom.",

  "One who remains equal in favorable and unfavorable situations, neither becoming overly happy nor hateful, possesses steady wisdom.",

  "Just as a tortoise withdraws its limbs from all directions, a person who withdraws the senses from their objects develops steady wisdom.",

  "When a person stays away from sense objects, the external attraction decreases, but the inner desire may remain. That desire disappears upon experiencing the Supreme Truth.",

  "The senses are so powerful that they can pull away even the mind of a wise person who is sincerely trying to control them.",

  "Control all the senses, place your mind in Me and remain established in yoga. The wisdom of one whose senses are controlled becomes steady.",

  "By constantly thinking about sense objects, attachment develops. From attachment comes desire, and from desire comes anger.",

  "From anger arises delusion, from delusion comes confusion of memory, from confusion of memory comes destruction of intellect, and from destruction of intellect comes downfall.",

  "A person who controls the senses and moves among sense objects free from attachment and aversion attains peace of mind.",

  "When peace of mind is attained, all suffering begins to disappear and the intellect quickly becomes steady.",

  "One whose mind and senses are uncontrolled cannot have steady wisdom. Without steady wisdom there is no meditation, and without meditation there is no peace.",

  "Just as a strong wind can carry a boat away from its course, even one uncontrolled sense can carry away the mind and wisdom of a person.",

  "Therefore, O mighty-armed one, the wisdom of the person whose senses are completely controlled becomes steady.",

  "What is night for ordinary people is a time of awakening for the self-controlled person, while what ordinary people are awake to appears like night to the wise.",

  "Just as rivers continuously flow into the ocean but the ocean remains steady, the person into whom desires enter without causing disturbance attains peace.",

  "The person who gives up all desires, lives without ego and possessiveness, and does not consider anything as 'mine' attains true peace.",

  "O Partha, this is the state of Brahman. One who attains it is no longer deluded. Being established in this state even at the final moment, a person attains the Supreme Truth."
];


// ====================================================
// SEED / UPDATE CHAPTER 2
// ====================================================

const seedChapter2 = async () => {
  try {

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    // Put the Sanskrit in first, so this also works on an empty database
    for (const { verseNumber, sanskrit } of require("./seed/chapter2-sanskrit.json")) {
      await Shloka.updateOne({ chapterNumber: 2, verseNumber }, { $set: { sanskrit } }, { upsert: true });
    }

    // Get Chapter 2 verses already stored in MongoDB
    const verses = await Shloka.find({
      chapterNumber: 2
    }).sort({
      verseNumber: 1
    });

    console.log(
      `Chapter 2 verses found in database: ${verses.length}`
    );

    if (verses.length !== 72) {
      throw new Error(
        `Expected 72 Chapter 2 verses, but found ${verses.length}`
      );
    }

    // Safety check
    if (
      hindiMeanings.length !== 72 ||
      englishMeanings.length !== 72
    ) {
      throw new Error(
        "Hindi or English meaning count is not 72"
      );
    }

    // Update all 72 verses
    for (const verse of verses) {

      const number = verse.verseNumber;

      await Shloka.updateOne(
        {
          chapterNumber: 2,
          verseNumber: number
        },
        {
          $set: {
            // Sanskrit remains unchanged
            sanskrit: verse.sanskrit,

            // Transliteration remains unchanged
            transliteration: verse.transliteration || "",

            // Add Hindi
            hindiMeaning: hindiMeanings[number - 1],

            // Add English
            englishMeaning: englishMeanings[number - 1]
          }
        }
      );

      console.log(
        `Chapter 2 Verse ${number} updated`
      );
    }

    // Verify
    const finalData = await Shloka.find({
      chapterNumber: 2
    }).sort({
      verseNumber: 1
    });

    console.log("");
    console.log("======================================");
    console.log("CHAPTER 2 SEED COMPLETED");
    console.log("======================================");
    console.log(
      `Total verses: ${finalData.length}`
    );

    console.log(
      `Sanskrit: ${
        finalData.filter(
          v => v.sanskrit && v.sanskrit.trim() !== ""
        ).length
      }/72`
    );

    console.log(
      `Hindi: ${
        finalData.filter(
          v => v.hindiMeaning && v.hindiMeaning.trim() !== ""
        ).length
      }/72`
    );

    console.log(
      `English: ${
        finalData.filter(
          v => v.englishMeaning && v.englishMeaning.trim() !== ""
        ).length
      }/72`
    );

    console.log("======================================");

    await mongoose.disconnect();

    process.exit(0);

  } catch (error) {

    console.error(
      "Chapter 2 Seed Error:",
      error.message
    );

    await mongoose.disconnect();

    process.exit(1);
  }
};

seedChapter2();