-- Migration: Add new fields to venues table and populate with Coimbatore venues
USE eventzen;

-- Add new columns to venues table (ignore errors if columns already exist)
ALTER TABLE venues ADD COLUMN city VARCHAR(100) NOT NULL DEFAULT 'Coimbatore' AFTER location;
ALTER TABLE venues ADD COLUMN address TEXT NULL AFTER city;
ALTER TABLE venues ADD COLUMN latitude DECIMAL(10,8) NULL AFTER address;
ALTER TABLE venues ADD COLUMN longitude DECIMAL(11,8) NULL AFTER latitude;
ALTER TABLE venues ADD COLUMN image_url VARCHAR(500) NULL AFTER base_price;
ALTER TABLE venues ADD COLUMN venue_type VARCHAR(60) NULL AFTER image_url;
ALTER TABLE venues ADD COLUMN rating DECIMAL(2,1) NULL DEFAULT 0.0 AFTER venue_type;
ALTER TABLE venues ADD COLUMN amenities TEXT NULL AFTER rating;
ALTER TABLE venues ADD COLUMN description TEXT NULL AFTER amenities;

-- Add indexes (ignore errors if indexes already exist)
ALTER TABLE venues ADD KEY idx_venues_city (city);
ALTER TABLE venues ADD KEY idx_venues_venue_type (venue_type);

-- Insert sample venues around Coimbatore
INSERT INTO venues (name, location, city, address, latitude, longitude, capacity, base_price, image_url, venue_type, rating, amenities, description) VALUES
-- Hotels
('The Residency Towers', 'Avinashi Road, Coimbatore', 'Coimbatore', '1633, Avinashi Road, Peelamedu', 11.0168, 76.9558, 200, 35000.00, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.5, 'AC, Parking, Catering, WiFi, Projector', 'Premium business hotel with modern banquet facilities'),
('Hotel Heritage Inn', 'Trichy Road, Coimbatore', 'Coimbatore', '736, Trichy Road, Singanallur', 11.0127, 77.0386, 150, 28000.00, 'https://images.unsplash.com/photo-1519167758481-83f29da8c317?w=800', 'Hotel', 4.3, 'AC, Parking, Catering, WiFi', 'Elegant hotel with spacious event halls'),
('Le Meridien Coimbatore', 'Race Course, Coimbatore', 'Coimbatore', 'Race Course Road, Near Codissia', 11.0189, 76.9674, 300, 45000.00, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 4.8, 'AC, Parking, Catering, WiFi, Pool, Gym, Spa', 'Luxury 5-star hotel with world-class banquet facilities'),
('Vivanta Coimbatore', 'Raceourse Road, Coimbatore', 'Coimbatore', '1690, Trichy Road, Ramanathapuram', 11.0302, 77.0250, 250, 42000.00, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 'Hotel', 4.7, 'AC, Parking, Catering, WiFi, Pool, Gym', 'Taj Group hotel with sophisticated event spaces'),
('Hotel City Tower', 'Sivaswamy Road, Coimbatore', 'Coimbatore', '53, Sivaswamy Road, RS Puram', 11.0056, 76.9515, 120, 22000.00, 'https://images.unsplash.com/photo-1549294413-26f195200c16?w=800', 'Hotel', 4.2, 'AC, Parking, Catering, WiFi', 'Centrally located hotel with modern amenities'),

-- Banquet Halls & Event Spaces
('Grand Plaza Convention Center', 'Avinashi Road, Coimbatore', 'Coimbatore', 'Avinashi Road, Near Airport', 11.0282, 76.9851, 500, 55000.00, 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800', 'Convention Center', 4.6, 'AC, Parking, Catering, WiFi, Sound System, Stage', 'Massive convention center perfect for large gatherings'),
('SKS Palace', 'Mettupalayam Road, Coimbatore', 'Coimbatore', 'Mettupalayam Road, Chinniampalayam', 11.0476, 76.9553, 400, 48000.00, 'https://images.unsplash.com/photo-1519167758481-83f29da8c317?w=800', 'Banquet Hall', 4.4, 'AC, Parking, Catering, Decoration, Sound System', 'Spacious banquet hall with traditional architecture'),
('Codissia Trade Fair Complex', 'Avinashi Road, Coimbatore', 'Coimbatore', 'Avinashi Road, Near Airport', 11.0345, 76.9923, 1000, 75000.00, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 'Convention Center', 4.5, 'AC, Parking, Catering, WiFi, Exhibition Space', 'Large exhibition and convention center'),
('Lakshmi Mills Auditorium', 'Coimbatore', 'Coimbatore', 'Puliakulam Road', 11.0015, 76.9612, 300, 38000.00, 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 'Auditorium', 4.3, 'AC, Parking, Sound System, Stage, Projector', 'Heritage auditorium with excellent acoustics'),
('Bharani Mahal', 'Trichy Road, Coimbatore', 'Coimbatore', 'Trichy Road, Near Ukkadam', 10.9979, 76.9744, 350, 40000.00, 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800', 'Banquet Hall', 4.4, 'AC, Parking, Catering, Decoration, WiFi', 'Popular wedding and event venue'),

-- Resorts & Garden Venues
('Black Thunder Resort', 'Mettupalayam, Coimbatore', 'Coimbatore', 'Mettupalayam Road, Ooty Highway', 11.0945, 76.9456, 180, 32000.00, 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800', 'Resort', 4.5, 'AC, Parking, Catering, Outdoor, Pool', 'Resort with beautiful outdoor event spaces'),
('Isha Yoga Center', 'Velliangiri Foothills, Coimbatore', 'Coimbatore', 'Velliangiri Foothills, Semmedu', 11.0011, 76.7341, 250, 35000.00, 'https://images.unsplash.com/photo-1505692952047-1a78307f1477?w=800', 'Spiritual Center', 4.9, 'AC, Parking, Catering, Meditation Halls, Gardens', 'Serene venue with spiritual ambiance'),
('Annamalai Mahal', 'Pollachi Road, Coimbatore', 'Coimbatore', 'Pollachi Road, Near Othakalmandapam', 10.8852, 76.9554, 200, 30000.00, 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800', 'Banquet Hall', 4.2, 'AC, Parking, Catering, Garden, Stage', 'Garden-style banquet with indoor/outdoor options'),

-- Smaller Hotels & Venues
('Hotel Blue Star', 'Gandhipuram, Coimbatore', 'Coimbatore', 'Cross Cut Road, Gandhipuram', 11.0186, 76.9673, 80, 18000.00, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.0, 'AC, Parking, Catering, WiFi', 'Budget-friendly hotel with intimate event space'),
('Hotel Kannappa', 'RS Puram, Coimbatore', 'Coimbatore', 'Dewan Bahadur Road, RS Puram', 11.0067, 76.9558, 100, 20000.00, 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'Hotel', 4.1, 'AC, Parking, Catering', 'Classic hotel with traditional South Indian hospitality'),
('Hotel Presidio', 'Avinashi Road, Coimbatore', 'Coimbatore', 'Avinashi Road, Peelamedu', 11.0235, 76.9612, 90, 19000.00, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 'Hotel', 4.0, 'AC, Parking, Catering, WiFi', 'Modern business hotel with conference facilities'),
('Paradise Garden', 'Saravanampatti, Coimbatore', 'Coimbatore', 'Saravanampatti, Thudiyalur Road', 11.0776, 77.0034, 150, 25000.00, 'https://images.unsplash.com/photo-1519167758481-83f29da8c317?w=800', 'Garden Venue', 4.3, 'Parking, Catering, Outdoor, Decoration', 'Beautiful garden venue for outdoor events'),
('Sree Annapoorna', 'RS Puram, Coimbatore', 'Coimbatore', 'East Arokiasamy Road, RS Puram', 11.0089, 76.9534, 120, 22000.00, 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800', 'Banquet Hall', 4.2, 'AC, Parking, Catering, WiFi', 'Renowned venue known for authentic South Indian cuisine'),
('KG Convention Centre', 'Saibaba Colony, Coimbatore', 'Coimbatore', 'Trichy Road, Near Saibaba Temple', 11.0234, 77.0123, 180, 28000.00, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 'Convention Center', 4.3, 'AC, Parking, Catering, WiFi, Sound System', 'Multi-purpose convention center'),
('Hotel GRT Sree Lakhshmi', 'Racecourse, Coimbatore', 'Coimbatore', 'Racecourse, Nehru Stadium', 11.0201, 76.9702, 140, 26000.00, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'Hotel', 4.3, 'AC, Parking, Catering, WiFi, Pool', 'Comfortable hotel with excellent banquet services'),
('Maharaja Convention Hall', 'Gandhipuram, Coimbatore', 'Coimbatore', 'Avinashi Road, Gandhipuram', 11.0212, 76.9689, 200, 32000.00, 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 'Banquet Hall', 4.4, 'AC, Parking, Catering, Stage, Sound System', 'Grand hall suitable for weddings and corporate events');

SELECT 'Venues migration completed!' as Status;