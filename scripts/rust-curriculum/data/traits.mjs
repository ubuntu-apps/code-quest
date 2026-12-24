// Traits and generics: stages in order, then the easy, medium and hard side quests. Each lives in its own file under traits/.
import traits from './traits/traits.mjs'
import defaultMethods from './traits/default-methods.mjs'
import traitParams from './traits/trait-params.mjs'
import genericFunctions from './traits/generic-functions.mjs'
import genericTypes from './traits/generic-types.mjs'
import operators from './traits/operators.mjs'
import ordering from './traits/ordering.mjs'
import traitObjects from './traits/trait-objects.mjs'
import ownIterators from './traits/own-iterators.mjs'
import lifetimes from './traits/lifetimes.mjs'
import notifier from './traits/project-notifier.mjs'
import storeroom from './traits/project-storeroom.mjs'
import robots from './traits/project-robots.mjs'

export const traitsTopics = [traits, defaultMethods, traitParams, genericFunctions, genericTypes, operators, ordering, traitObjects, ownIterators, lifetimes, notifier, storeroom, robots]
