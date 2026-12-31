(() => {
  function sendQuestion(source) {
    switch (source) {
      case 'first': return 'How does the first order turn out? The barista’s first try shows what the untrained model can do.'
      case 'check': return 'With the same order on the counter again, you can compare the model’s replies before and after practice.'
      case 'history': return 'The barista clips earlier slips to this order. The model can use those messages as clues in this reply.'
      case 'document': return 'The barista clips a recipe to the order. The model reads that passage along with your question.'
      case 'before': return 'The barista takes the order on its own. This gives you a reply to compare with the next try.'
      case 'withClue': return 'A note on the order gives the model a clue for one reply. The weights stay the same.'
      case 'withoutClue': return 'The barista removes the note. The model sees the original question again with its weights unchanged.'
      case 'afterCorrection': return 'The barista retries the order with the new settings. The model uses its updated weights without a hint.'
      default: return 'The barista sends your order to the kitchen. The model will answer using its current settings.'
    }
  }

  function documentStep({phase, scene, mode, count, index, missingVector, cafeTitle}) {
    if (missingVector) return 'The barista is missing tasting notes. The search needs a usable vector for both the question and the passage.'
    switch (phase) {
      case 'read':
      case 'text': return 'The barista copies a menu into the recipe book. The app reads the text so it can split it into passages.'
      case 'chunk': return index != null
        ? 'The barista holds up one recipe card. The app shows the text pieces, or tokens, in this chunk.'
        : 'The barista cuts a long menu into recipe cards. Each short passage, called a chunk, can be searched on its own.'
      case 'query': return 'What should the barista look for? Your question helps the app find matching passages.'
      case 'index': return mode === 'model'
        ? 'The barista blends tasting notes. The app averages the known words’ lists of numbers into one vector per chunk.'
        : 'The barista lists each card’s flavors. Each chunk gets a list of numbers called a vector, with rarer words counting more.'
      case 'indexed': return 'The barista files the cards by their tasting notes. The app keeps each chunk’s vector ready for a search.'
      case 'compare': return 'How close are the flavors? The question and passage score higher when their vectors point in similar directions.'
      case 'rank': return count === 0
        ? 'The barista finds no card with the requested ingredients. Try a keyword that appears in the document.'
        : 'The barista checks off matching ingredients. The app ranks passages by shared words, giving rare matches more weight.'
      case 'ranked': return count === 0
        ? 'No card fits the order. None of the passages scored above zero for this question.'
        : 'The barista shows the closest cards first. A high score suggests a passage to read, so check its wording.'
      case 'inspect': return scene === 'search'
        ? 'The barista checks one card against your order. The score shows how closely their vectors line up.'
        : 'The barista studies one card’s tasting notes. You can inspect the numbers that represent this passage.'
      case 'pick': return cafeTitle === 'Pin the chosen card'
        ? 'The barista pins one recipe to the order. The app adds the chosen passage to your next question.'
        : 'Double-check the recipe with the barista. Read the selected passage to see whether it answers your question.'
      case 'attach': return 'The barista clips a card to your slip. Its text becomes a clue in your chat draft and leaves the weights alone.'
      case 'toggle': return scene === 'clear'
        ? 'The barista sets the recipe box aside. Chat will skip automatic document searches.'
        : 'The barista opens the recipe box. Chat can now search your passages for a clue.'
      case 'lessons': return count === 0
        ? 'The practice stack is empty. Select a passage to make examples for the model.'
        : 'The barista makes practice cards. Each example pairs the start of a passage with the text that follows.'
      case 'clear': return 'The recipe book goes back on the shelf. Clearing the search list leaves the model’s weights unchanged.'
      case 'error': return 'The barista pauses while copying a recipe. Check the file message to see why the app stopped reading.'
    }
  }

  function guideStep({action, phase, scene, cafeTitle}) {
    switch (action) {
      case 'sort':
        switch (cafeTitle) {
          case 'File the practice orders': return 'The barista sets out practice orders. Only examples in the training pile guide changes to the model’s weights.'
          case 'Save some for a quiz': return 'The barista saves a few orders for a quiz. These examples measure progress without changing the weights.'
          case 'Seal the final orders': return 'The barista seals a set of fresh orders for a final test. These examples stay out of training.'
          default: return 'The barista shuffles the cards so the examples can be split into practice, progress checks and a final test.'
        }
      case 'search':
        if (scene === 'cut') return 'The barista separates the notices. Each block of text between blank lines becomes a passage to search.'
        return scene === 'match'
          ? 'The barista picks the best matching notice. The app puts that passage beside the question for the model to read.'
          : 'The barista scans the headings. The app counts words they share with the question to find the closest one.'
      case 'prompt': return 'The barista reads a fresh order. The model sees the test question while the answer key stays hidden.'
      case 'test':
        if (scene === 'match') return 'The barista checks an item off the slip. This part of the model’s reply matches the answer key.'
        if (scene === 'error') return 'The barista spots a different item. At this position the model’s reply differs from the expected answer.'
        return 'The barista sets aside a fresh order. A test checks how the model handles examples it hasn’t practiced.'
      case 'check': return scene === 'error'
        ? 'The barista sends the order back. Comparing the whole reply with the original shows a mismatch.'
        : 'The barista checks the whole order. The reply agrees with the expected answer.'
      case 'apply': return scene === 'write'
        ? 'The barista counts the tickets first. Use that tally to check the numbers in the model’s reply.'
        : 'The barista reads two receipts. Compare both totals with the original tickets to check the replies.'
    }
    if (phase === 'network' && scene === 'write') return 'Where does this item go on the slip? The model uses position numbers to keep track of word order.'
    if (cafeTitle === 'Pair the item with its place') return 'The barista pairs an item with its place. The model adds the numbers for the token and its position.'
    if (cafeTitle === 'Trace what changed the taste') return 'The barista traces a taste back to the dials. The model works backward to estimate how each weight affects loss.'
    if (phase === 'play' && scene === 'send') return 'The barista sends the same slip twice. Compare how the model answers before and after training.'
    if (phase === 'host' && scene === 'encode') return 'Like a barista entering menu codes, the app turns the words and punctuation on your slip into token IDs.'
    if (phase === 'host' && scene === 'write') return 'The barista adds one item to the slip. The model uses the longer sequence to predict what comes next.'
  }

  window.explainCafeStep = event => {
    const {action, phase, scene, kind, source, token, cafeTitle} = event || {}
    const chat = action === 'chat', correct = action === 'correct'
    const detail = action === 'document' ? documentStep(event) : guideStep(event || {})
    if (detail) return detail
    if (phase === 'error' || scene === 'error') return action === 'explore'
      ? 'The barista needs a familiar ingredient. Check the search words so the app can look up their vectors.'
      : 'The barista pauses the order. Check the message in the app to see why this step stopped.'
    if (phase === 'attention' || action === 'attention') return 'Which clues on the slip matter most? Attention lets some tokens influence the next prediction more than others.'
    if (phase === 'visit') {
      switch (action) {
        case 'start': return 'The barista tries the machine with random settings. The model makes its first guess before any training.'
        case 'train': return 'The barista lays out the practice cards. The model will use the examples together to learn what comes next.'
        case 'chat': return 'Your question is a new order. The model uses it to prepare a reply while its weights stay fixed.'
        case 'explore': return 'The barista compares flavors. Here you can compare the lists of numbers, called vectors, that represent words.'
        case 'document': return 'The barista cuts a menu into cards. The app splits a document into short passages you can search.'
        default: return 'The barista writes an order and what to serve. Each question and answer pair gives the model a practice example.'
      }
    }
    switch (phase) {
      case 'B': return 'The counter is your browser. Write an order here and see the reply the model sends back.'
      case 'P': return 'The kitchen takes tickets from the counter. A local Python program handles requests from your browser.'
      case 'T': return 'The barista splits an order into items. The app splits text into pieces called tokens and gives each one an ID.'
      case 'G': return 'The machine brews with its current settings. Your computer uses the model’s weights to calculate predictions.'
      case 'R': return 'The barista keeps the cards within reach. Your computer holds the examples and model weights in working memory.'
      case 'preview': return chat
        ? 'The barista writes your order. The browser previews the words and punctuation that will become tokens.'
        : 'The barista writes practice cards. Pair each question with the answer you want the model to learn.'
      case 'context': return 'The barista chooses which earlier slips to include. The model sees only the chat history sent with this question.'
      case 'draft': return cafeTitle === 'Add a reminder'
        ? 'The barista drafts a reminder. A clue can guide one reply while the model’s weights stay the same.'
        : 'You can still revise the barista’s order slip. The model’s weights stay unchanged until you teach the correction.'
      case 'clue':
      case 'inference': return 'The barista can add a note to the second order. Compare the replies while the model’s weights stay fixed.'
      case 'query': return 'The barista writes down flavors to compare. The app will look up the numbers that represent your search words.'
      case 'compare':
      case 'pick': return 'The barista compares two recipes. A higher score means their word vectors point in more similar directions.'
      case 'send':
        if (chat) return sendQuestion(source)
        if (correct) return 'The barista sends back one corrected order. Your question and preferred answer form a single training example.'
        return action === 'train'
          ? 'The barista sends a request to practice. The app will reuse the examples it already has in memory.'
          : 'The barista passes the stack to the kitchen. The browser sends your examples to the local app to build a model.'
      case 'server': return correct
        ? 'The barista checks the corrected slip. The app checks the current model and its vocabulary before training.'
        : 'The kitchen checks the ticket. The local app checks your request before the model gets to work.'
      case 'tokens':
        if (action === 'start') return 'The barista numbers the menu. Each distinct piece of text gets an ID in the model’s vocabulary.'
        if (action === 'tokens' || source === 'journey') break
        return 'Each menu item has a code. The app gives each piece of your question a number from its list of token IDs.'
      case 'weights': return 'The machine starts with random dial settings. These numbers, called weights, shape the model’s first predictions.'
      case 'mask': return 'The barista covers the rest of the slip. The model can only use the text so far to predict the next token.'
      case 'batch': return 'One stack of practice orders is a batch. The model works on these examples together.'
      case 'forward':
      case 'predict':
        if (chat) return 'The barista rereads the slip. The model uses your question and the reply so far to score possible next tokens.'
        if (correct) return 'The barista uncovers the corrected slip piece by piece. Each prediction uses the right answer up to that point.'
        return 'The barista tries the current recipe. The model predicts what comes next at each spot on the practice cards.'
      case 'measure': return 'Time for a taste test. The smaller the chance the model gave the correct token, the larger its penalty.'
      case 'loss':
        if (kind === 'replay') return 'The barista reads an earlier tasting note. This recorded loss measures prediction errors at that step.'
        if (correct) return 'The barista grades just the corrected order. Only the answer tokens and the stop marker count toward this loss.'
        return 'How close was the taste to the recipe? Loss rises when the model gives the right tokens lower chances.'
      case 'update':
      case 'adjust': return correct
        ? 'The barista adjusts the dials once. The model changes its weights using the errors on your preferred answer.'
        : 'Turning the machine’s dials is like changing the model’s weights. Training adjusts them to try to reduce errors.'
      case 'history': return 'The barista checks an earlier recipe. The recorded score shows how the model was doing at this point in training.'
      case 'reply':
        if (correct) return 'The barista keeps the new settings. The model can now try your question again with the adjusted weights.'
        if (action === 'start') return 'The machine is ready for a first order. The app has the new model’s vocabulary and starting score.'
        if (action === 'train') return 'The barista keeps the new settings. The app shows the training scores so you can check what changed.'
        if (token === '<eos>') return 'Order complete. The model chose the stop marker and the app returns the reply without it.'
        if (chat && token) return 'The barista has reached the end of the slip. The app returns the reply because it hit the length limit.'
        return 'The barista hands over the order. The app shows the reply and keeps the model’s weights unchanged.'
      case 'reset': return 'The barista clears the counter. The app lets go of this model so you can build a fresh one.'
    }
    switch (phase === 'token' ? 'serve' : scene) {
      case 'send': return 'The barista passes a ticket to the kitchen. The browser asks the local app to run the selected example.'
      case 'write': return 'The barista prepares a slip. The words you put on it become the input the model reads.'
      case 'encode': return 'The barista looks up a recipe by number. Each token ID picks a row of numbers the model can use.'
      case 'brew': return 'The barista uses the current recipe. The model calculates how likely each next token is.'
      case 'score': return kind === 'replay'
        ? 'The barista checks a saved tasting note. The recorded loss shows how well the model predicted the practice text.'
        : 'The barista compares the taste with the recipe. The model’s loss measures how far its predictions missed the mark.'
      case 'adjust': return 'The barista turns the dials. Training changes the model’s weights to try to lower the loss.'
      case 'serve':
        if (token === '<eos>') return 'The barista marks the order complete. The model chose a stop token, so it adds no more text.'
        return token
          ? 'The barista adds one item to the order. The chosen token joins the reply and can guide the next prediction.'
          : 'The barista hands over a receipt. The browser receives the reply and a record of the model’s predictions.'
      default: return 'The barista waits for an order. A question and its answer give the model an example to practice on.'
    }
  }
})()
