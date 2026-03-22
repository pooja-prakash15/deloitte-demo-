-- Add more vendors to EventZen database with pricing and images
-- Similar to venue additions, includes caterers, decorators, photographers, etc.

USE eventzen;

-- First, enhance vendors table to include image_url and description
-- Check and add columns only if they don't exist
SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = 'vendors'
   AND table_schema = DATABASE()
   AND column_name = 'image_url') > 0,
  'SELECT 1',
  'ALTER TABLE vendors ADD COLUMN image_url VARCHAR(500) NULL AFTER contact'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = 'vendors'
   AND table_schema = DATABASE()
   AND column_name = 'description') > 0,
  'SELECT 1',
  'ALTER TABLE vendors ADD COLUMN description TEXT NULL AFTER image_url'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = 'vendors'
   AND table_schema = DATABASE()
   AND column_name = 'rating') > 0,
  'SELECT 1',
  'ALTER TABLE vendors ADD COLUMN rating DECIMAL(2,1) NULL DEFAULT 0.0 AFTER description'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @preparedStatement = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE table_name = 'vendors'
   AND table_schema = DATABASE()
   AND column_name = 'location') > 0,
  'SELECT 1',
  'ALTER TABLE vendors ADD COLUMN location VARCHAR(220) NULL AFTER rating'
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- CATERING VENDORS (15 entries)
INSERT INTO vendors (name, service_type, price, contact, image_url, description, rating, location) VALUES
('Royal Feast Caterers', 'Catering', 45000.00, '+91 98765 43210', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800', 'Premium catering with multi-cuisine options. Specializes in North Indian, South Indian, and Continental dishes. Includes live counters and customized menus.', 4.8, 'Coimbatore'),
('Spice Garden Catering', 'Catering', 35000.00, '+91 98765 43211', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', 'Traditional South Indian catering with authentic flavors. Known for grand buffets and live dosa counters. Perfect for weddings and large events.', 4.6, 'Coimbatore'),
('Gourmet Express', 'Catering', 55000.00, '+91 98765 43212', 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800', 'Fine dining catering service with international cuisine expertise. Features molecular gastronomy and fusion dishes. Award-winning chefs.', 4.9, 'Coimbatore'),
('Tasty Bites Catering', 'Catering', 28000.00, '+91 98765 43213', 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=800', 'Budget-friendly catering without compromising quality. Offers vegetarian and non-vegetarian packages. Great for corporate events.', 4.3, 'Coimbatore'),
('Maharaja Caterers', 'Catering', 65000.00, '+91 98765 43214', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800', 'Luxury catering for high-end events. Specializes in royal Mughlai cuisine and elaborate presentations. White-glove service included.', 4.9, 'Coimbatore'),
('Green Leaf Organic Catering', 'Catering', 42000.00, '+91 98765 43215', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800', 'Organic and farm-to-table catering. Focuses on healthy, sustainable ingredients. Vegan and gluten-free options available.', 4.7, 'Coimbatore'),
('Coastal Delights Caterers', 'Catering', 38000.00, '+91 98765 43216', 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800', 'Seafood and coastal cuisine specialists. Fresh catch daily. Perfect for beach-themed or outdoor events.', 4.5, 'Coimbatore'),
('Tandoor Tales', 'Catering', 40000.00, '+91 98765 43217', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800', 'North Indian and tandoori specialists. Live tandoor counters and naan bar. Famous for kebabs and biryanis.', 4.7, 'Coimbatore'),
('Sweet & Savory Catering', 'Catering', 32000.00, '+91 98765 43218', 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800', 'Balanced menu with emphasis on desserts. Includes live dessert stations. Perfect for birthday parties and celebrations.', 4.4, 'Coimbatore'),
('Continental Kitchen Catering', 'Catering', 48000.00, '+91 98765 43219', 'https://images.unsplash.com/photo-1543353071-10c8ba85a904?w=800', 'European and American cuisine specialists. Perfect for cocktail parties and corporate events. Wine pairing available.', 4.6, 'Coimbatore'),
('Heritage Feast Caterers', 'Catering', 52000.00, '+91 98765 43220', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800', 'Traditional Tamil and Kerala cuisine. Serves on banana leaves. Authentic temple-style cooking.', 4.8, 'Coimbatore'),
('Global Flavors Catering', 'Catering', 58000.00, '+91 98765 43221', 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800', 'International buffet specialists. Offers cuisines from 15+ countries. Perfect for destination wedding style events.', 4.8, 'Coimbatore'),
('Chaat & Street Food Co', 'Catering', 25000.00, '+91 98765 43222', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800', 'Live street food counters. Includes pani puri, bhel puri, and regional chaat varieties. Great for casual events.', 4.5, 'Coimbatore'),
('BBQ Nation Caterers', 'Catering', 44000.00, '+91 98765 43223', 'https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?w=800', 'Barbecue and grilled food specialists. Live BBQ counters with premium cuts. Outdoor catering expertise.', 4.7, 'Coimbatore'),
('Divine Dining Services', 'Catering', 50000.00, '+91 98765 43224', 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800', 'Premium banquet catering. Perfect for weddings and grand celebrations. Includes themed food presentations.', 4.8, 'Coimbatore'),

-- DECORATION VENDORS (12 entries)
('Elegant Events Decor', 'Decoration', 75000.00, '+91 98765 43225', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800', 'Full-service event decoration. Specializes in floral arrangements, lighting, and stage design. Creates magical ambiances.', 4.9, 'Coimbatore'),
('Floral Paradise Decorators', 'Decoration', 55000.00, '+91 98765 43226', 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800', 'Fresh flower decoration specialists. Exotic and seasonal flowers. Custom bridal bouquets and centerpieces.', 4.7, 'Coimbatore'),
('Crystal Dreams Decor', 'Decoration', 85000.00, '+91 98765 43227', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800', 'Luxury crystal and chandelier decorations. LED lighting effects. Perfect for premium weddings and galas.', 4.9, 'Coimbatore'),
('Balloon Fiesta', 'Decoration', 18000.00, '+91 98765 43228', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800', 'Creative balloon decorations. Balloon arches, columns, and themed designs. Great for birthday parties and kids events.', 4.5, 'Coimbatore'),
('Theme World Decorators', 'Decoration', 68000.00, '+91 98765 43229', 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800', 'Themed event specialists. Bollywood, Hollywood, Royal, Vintage themes. Complete transformation packages.', 4.8, 'Coimbatore'),
('Light & Sound Decor', 'Decoration', 45000.00, '+91 98765 43230', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800', 'Lighting and audio-visual decorations. LED screens, laser shows, and uplighting. Creates stunning visual experiences.', 4.6, 'Coimbatore'),
('Rustic Charm Decorators', 'Decoration', 52000.00, '+91 98765 43231', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800', 'Vintage and rustic theme specialists. Wooden props, vintage furniture, and natural elements. Perfect for outdoor weddings.', 4.7, 'Coimbatore'),
('Royal Stage Crafters', 'Decoration', 95000.00, '+91 98765 43232', 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=800', 'Grand stage and mandap designers. Traditional and contemporary styles. Custom-built stages with intricate details.', 4.9, 'Coimbatore'),
('Fairy Lights & Beyond', 'Decoration', 35000.00, '+91 98765 43233', 'https://images.unsplash.com/photo-1513623935135-c896b59073c1?w=800', 'String lights and fairy light specialists. Creates romantic and whimsical atmospheres. Perfect for evening events.', 4.6, 'Coimbatore'),
('Drape & Design Studio', 'Decoration', 48000.00, '+91 98765 43234', 'https://images.unsplash.com/photo-1519167758481-83f29da8c2f1?w=800', 'Fabric draping and ceiling decoration experts. Luxurious fabrics and elegant designs. Transforms any venue.', 4.7, 'Coimbatore'),
('Garden Glam Decorators', 'Decoration', 62000.00, '+91 98765 43235', 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800', 'Outdoor and garden wedding specialists. Natural and organic decoration style. Uses sustainable materials.', 4.8, 'Coimbatore'),
('Sparkle & Shine Events', 'Decoration', 72000.00, '+91 98765 43236', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', 'Glitter and glamour theme specialists. Mirror work, sequins, and metallic decorations. Perfect for sangeet nights.', 4.8, 'Coimbatore'),

-- PHOTOGRAPHY & VIDEOGRAPHY (10 entries)
('Moments Forever Studio', 'Photography', 65000.00, '+91 98765 43237', 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800', 'Professional wedding photography and videography. Candid shots and cinematic videos. 2 photographers, 2 videographers team.', 4.9, 'Coimbatore'),
('Lens & Light Photography', 'Photography', 45000.00, '+91 98765 43238', 'https://images.unsplash.com/photo-1471341971476-ae15ff5dd4ea?w=800', 'Creative photography with artistic touch. Pre-wedding shoots and event coverage. Drone photography included.', 4.7, 'Coimbatore'),
('Cinematic Dreams', 'Videography', 75000.00, '+91 98765 43239', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800', 'Premium videography with cinematic storytelling. 4K video, drone footage, and same-day edits. Award-winning team.', 4.9, 'Coimbatore'),
('Capture The Moment', 'Photography', 38000.00, '+91 98765 43240', 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800', 'Affordable photography packages. Candid and traditional styles. Digital album and prints included.', 4.5, 'Coimbatore'),
('Frame Perfect Studios', 'Photography', 55000.00, '+91 98765 43241', 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800', 'Contemporary photography with fashion-forward approach. Editorial style shoots. Instagram-worthy content.', 4.8, 'Coimbatore'),
('Royal Clicks', 'Photography', 85000.00, '+91 98765 43242', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800', 'Luxury wedding photography. Destination wedding specialists. International experience and portfolio.', 4.9, 'Coimbatore'),
('Candid Chronicles', 'Photography', 42000.00, '+91 98765 43243', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', 'Candid photography specialists. Natural and spontaneous moments. Photojournalistic style.', 4.6, 'Coimbatore'),
('Vision Films', 'Videography', 58000.00, '+91 98765 43244', 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800', 'Wedding film production. Short films and highlight reels. Music video style editing.', 4.7, 'Coimbatore'),
('Drone Eye View', 'Photography', 32000.00, '+91 98765 43245', 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800', 'Aerial photography and videography specialists. Drone footage for events and venues. Unique perspectives.', 4.6, 'Coimbatore'),
('Classic Portraits Studio', 'Photography', 48000.00, '+91 98765 43246', 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800', 'Traditional portrait and family photography. Studio setups at venue. Formal and posed photography.', 4.5, 'Coimbatore'),

-- DJ & MUSIC SERVICES (8 entries)
('Beat Masters DJ', 'DJ/Music', 35000.00, '+91 98765 43247', 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800', 'Professional DJ services with latest equipment. Bollywood, EDM, and retro music. Light show included.', 4.8, 'Coimbatore'),
('Live Band Express', 'DJ/Music', 65000.00, '+91 98765 43248', 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800', 'Live band performances. 6-piece band covering multiple genres. Perfect for sangeet and cocktail events.', 4.9, 'Coimbatore'),
('Symphony Sounds', 'DJ/Music', 55000.00, '+91 98765 43249', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800', 'Classical music ensemble. String quartets and orchestras. Perfect for elegant ceremonies.', 4.7, 'Coimbatore'),
('Party Rockers DJ', 'DJ/Music', 28000.00, '+91 98765 43250', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800', 'Energetic DJ for parties and celebrations. Wide music library. Budget-friendly packages.', 4.5, 'Coimbatore'),
('Folk Fusion Performers', 'DJ/Music', 42000.00, '+91 98765 43251', 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800', 'Traditional folk music and dance performers. Regional instruments. Cultural performances.', 4.6, 'Coimbatore'),
('Electronic Nights DJ', 'DJ/Music', 48000.00, '+91 98765 43252', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800', 'EDM and electronic music specialists. LED DJ booth and effects. Perfect for youth events.', 4.7, 'Coimbatore'),
('Acoustic Melodies', 'DJ/Music', 38000.00, '+91 98765 43253', 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800', 'Acoustic band for intimate gatherings. Guitar, piano, and vocals. Romantic and soulful performances.', 4.8, 'Coimbatore'),
('Retro Beats DJ', 'DJ/Music', 32000.00, '+91 98765 43254', 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=800', 'Specializes in 70s, 80s, 90s music. Nostalgic playlists. Great for themed parties.', 4.6, 'Coimbatore'),

-- MAKEUP & BEAUTY (6 entries)
('Glamour Studio', 'Makeup', 25000.00, '+91 98765 43255', 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800', 'Professional bridal makeup. HD and airbrush makeup. Hairstyling included.', 4.8, 'Coimbatore'),
('Bridal Bliss Beauty', 'Makeup', 35000.00, '+91 98765 43256', 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800', 'Complete bridal beauty package. Pre-bridal treatments, makeup, and styling. Premium products.', 4.9, 'Coimbatore'),
('Natural Glow Makeup', 'Makeup', 18000.00, '+91 98765 43257', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800', 'Natural and minimal makeup specialists. Organic and cruelty-free products. Perfect for day events.', 4.6, 'Coimbatore'),
('Salon on Wheels', 'Makeup', 28000.00, '+91 98765 43258', 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800', 'Mobile salon services. Hair, makeup, and nails at your venue. Convenience and quality.', 4.7, 'Coimbatore'),
('Celebrity Style Makeup', 'Makeup', 45000.00, '+91 98765 43259', 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=800', 'Celebrity makeup artist team. Fashion-forward looks. Perfect for photo shoots and high-profile events.', 4.9, 'Coimbatore'),
('Mehendi Magic', 'Makeup', 15000.00, '+91 98765 43260', 'https://images.unsplash.com/photo-1610484826917-0f101a462665?w=800', 'Traditional and contemporary mehendi designs. Bridal mehendi specialists. Natural henna.', 4.7, 'Coimbatore'),

-- EVENT PLANNING & COORDINATION (5 entries)
('Dream Makers Events', 'Event Planning', 125000.00, '+91 98765 43261', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 'Full-service wedding planning. End-to-end coordination. Vendor management and design consultation.', 4.9, 'Coimbatore'),
('Perfect Day Planners', 'Event Planning', 95000.00, '+91 98765 43262', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800', 'Corporate and social event planning. Budget optimization. Timeline and logistics management.', 4.8, 'Coimbatore'),
('Elite Event Coordinators', 'Event Planning', 85000.00, '+91 98765 43263', 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800', 'Day-of coordination specialists. Ensures smooth event execution. Emergency preparedness.', 4.7, 'Coimbatore'),
('Destination Dreams', 'Event Planning', 150000.00, '+91 98765 43264', 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', 'Destination wedding specialists. International and domestic destinations. Travel coordination included.', 4.9, 'Coimbatore'),
('Budget Bliss Planners', 'Event Planning', 55000.00, '+91 98765 43265', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800', 'Affordable event planning. Maximizes value within budget. Creative solutions and vendor negotiations.', 4.6, 'Coimbatore'),

-- ENTERTAINMENT (6 entries)
('Magic & More Entertainment', 'Entertainment', 22000.00, '+91 98765 43266', 'https://images.unsplash.com/photo-1514533212838-40bdf7c13309?w=800', 'Magicians and illusionists. Stage shows and close-up magic. Perfect for kids and family events.', 4.7, 'Coimbatore'),
('Dance Troupe International', 'Entertainment', 48000.00, '+91 98765 43267', 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800', 'Professional dance performances. Classical, contemporary, and Bollywood styles. Choreographed shows.', 4.8, 'Coimbatore'),
('Comedy Central Shows', 'Entertainment', 35000.00, '+91 98765 43268', 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800', 'Stand-up comedy and improv shows. Clean comedy for all audiences. Interactive performances.', 4.6, 'Coimbatore'),
('Kids Party Entertainers', 'Entertainment', 18000.00, '+91 98765 43269', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800', 'Children entertainment specialists. Games, activities, and characters. Birthday party experts.', 4.7, 'Coimbatore'),
('Cultural Performance Group', 'Entertainment', 42000.00, '+91 98765 43270', 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800', 'Traditional cultural performances. Regional dances, music, and art. Educational and entertaining.', 4.8, 'Coimbatore'),
('Fire & LED Show', 'Entertainment', 38000.00, '+91 98765 43271', 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800', 'Fire dancing and LED performances. Spectacular visual shows. Perfect for evening events.', 4.9, 'Coimbatore'),

-- TRANSPORTATION (4 entries)
('Luxury Car Rentals', 'Transportation', 45000.00, '+91 98765 43272', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800', 'Premium car rentals for weddings. Mercedes, BMW, Audi fleet. Decorated cars with chauffeur.', 4.8, 'Coimbatore'),
('Vintage Rides', 'Transportation', 35000.00, '+91 98765 43273', 'https://images.unsplash.com/photo-1581337204873-ef36aa186caa?w=800', 'Classic and vintage car rentals. Heritage cars for special occasions. Photo-worthy vehicles.', 4.9, 'Coimbatore'),
('Guest Transport Services', 'Transportation', 25000.00, '+91 98765 43274', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800', 'Bus and van rentals for guest transportation. Airport transfers and venue shuttles. Professional drivers.', 4.6, 'Coimbatore'),
('Horse Carriage Rentals', 'Transportation', 28000.00, '+91 98765 43275', 'https://images.unsplash.com/photo-1553531889-e6cf4d692b1b?w=800', 'Traditional horse carriages for bride/groom entry. Decorated and elegant. Unique wedding experience.', 4.7, 'Coimbatore');

-- Count total vendors after insertion
SELECT COUNT(*) as total_vendors FROM vendors;

-- Show summary by service type
SELECT service_type, COUNT(*) as count, 
       MIN(price) as min_price, 
       MAX(price) as max_price, 
       AVG(price) as avg_price
FROM vendors 
GROUP BY service_type
ORDER BY count DESC;